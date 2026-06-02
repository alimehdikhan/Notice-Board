import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

const VALID_CATEGORIES = ["EXAM", "EVENT", "GENERAL"] as const;
const VALID_PRIORITIES = ["NORMAL", "URGENT"] as const;

interface ValidationError {
  field: string;
  message: string;
}

function validateNoticeInput(body: Record<string, unknown>): ValidationError[] {
  const errors: ValidationError[] = [];

  // Title validation
  if (!body.title || typeof body.title !== "string" || body.title.trim().length === 0) {
    errors.push({ field: "title", message: "Title is required and cannot be empty." });
  } else if (body.title.trim().length > 255) {
    errors.push({ field: "title", message: "Title must be 255 characters or fewer." });
  }

  // Body validation
  if (!body.body || typeof body.body !== "string" || body.body.trim().length === 0) {
    errors.push({ field: "body", message: "Body is required and cannot be empty." });
  }

  // Category validation
  if (body.category && !VALID_CATEGORIES.includes(body.category as typeof VALID_CATEGORIES[number])) {
    errors.push({ field: "category", message: "Category must be one of: Exam, Event, General." });
  }

  // Priority validation
  if (body.priority && !VALID_PRIORITIES.includes(body.priority as typeof VALID_PRIORITIES[number])) {
    errors.push({ field: "priority", message: "Priority must be either Normal or Urgent." });
  }

  // PublishDate validation
  if (body.publishDate) {
    const date = new Date(body.publishDate as string);
    if (isNaN(date.getTime())) {
      errors.push({ field: "publishDate", message: "Publish date must be a valid date." });
    }
  }

  // ImageUrl validation (optional)
  if (body.imageUrl && typeof body.imageUrl === "string" && body.imageUrl.trim().length > 0) {
    try {
      new URL(body.imageUrl);
    } catch {
      errors.push({ field: "imageUrl", message: "Image URL must be a valid URL." });
    }
  }

  return errors;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === "GET") {
    try {
      const notices = await prisma.notice.findMany({
        orderBy: [
          { priority: "desc" }, // URGENT comes after NORMAL alphabetically, so desc puts URGENT first
          { publishDate: "desc" },
        ],
      });
      return res.status(200).json(notices);
    } catch (error) {
      console.error("Error fetching notices:", error);
      return res.status(500).json({ error: "Failed to fetch notices." });
    }
  }

  if (req.method === "POST") {
    try {
      const errors = validateNoticeInput(req.body);
      if (errors.length > 0) {
        return res.status(400).json({ errors });
      }

      const { title, body, category, priority, publishDate, imageUrl } = req.body;

      const notice = await prisma.notice.create({
        data: {
          title: title.trim(),
          body: body.trim(),
          category: category || "GENERAL",
          priority: priority || "NORMAL",
          publishDate: publishDate ? new Date(publishDate) : new Date(),
          imageUrl: imageUrl && imageUrl.trim().length > 0 ? imageUrl.trim() : null,
        },
      });

      return res.status(201).json(notice);
    } catch (error) {
      console.error("Error creating notice:", error);
      return res.status(500).json({ error: "Failed to create notice." });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: `Method ${req.method} not allowed.` });
}
