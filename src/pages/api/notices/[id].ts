import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

const VALID_CATEGORIES = ["EXAM", "EVENT", "GENERAL"] as const;
const VALID_PRIORITIES = ["NORMAL", "URGENT"] as const;

interface ValidationError {
  field: string;
  message: string;
}

function validateNoticeInput(body: Record<string, unknown>, isUpdate = false): ValidationError[] {
  const errors: ValidationError[] = [];

  // Title validation
  if ("title" in body) {
    if (!body.title || typeof body.title !== "string" || body.title.trim().length === 0) {
      errors.push({ field: "title", message: "Title is required and cannot be empty." });
    } else if (body.title.trim().length > 255) {
      errors.push({ field: "title", message: "Title must be 255 characters or fewer." });
    }
  } else if (!isUpdate) {
    errors.push({ field: "title", message: "Title is required." });
  }

  // Body validation
  if ("body" in body) {
    if (!body.body || typeof body.body !== "string" || body.body.trim().length === 0) {
      errors.push({ field: "body", message: "Body is required and cannot be empty." });
    }
  } else if (!isUpdate) {
    errors.push({ field: "body", message: "Body is required." });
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

  // ImageUrl validation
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
  const { id } = req.query;
  const noticeId = parseInt(id as string, 10);

  if (isNaN(noticeId)) {
    return res.status(400).json({ error: "Invalid notice ID." });
  }

  // GET single notice
  if (req.method === "GET") {
    try {
      const notice = await prisma.notice.findUnique({
        where: { id: noticeId },
      });

      if (!notice) {
        return res.status(404).json({ error: "Notice not found." });
      }

      return res.status(200).json(notice);
    } catch (error) {
      console.error("Error fetching notice:", error);
      return res.status(500).json({ error: "Failed to fetch notice." });
    }
  }

  // PUT update notice
  if (req.method === "PUT") {
    try {
      const existing = await prisma.notice.findUnique({
        where: { id: noticeId },
      });

      if (!existing) {
        return res.status(404).json({ error: "Notice not found." });
      }

      const errors = validateNoticeInput(req.body, false);
      if (errors.length > 0) {
        return res.status(400).json({ errors });
      }

      const { title, body, category, priority, publishDate, imageUrl } = req.body;

      const updated = await prisma.notice.update({
        where: { id: noticeId },
        data: {
          title: title.trim(),
          body: body.trim(),
          category: category || "GENERAL",
          priority: priority || "NORMAL",
          publishDate: publishDate ? new Date(publishDate) : existing.publishDate,
          imageUrl: imageUrl && imageUrl.trim().length > 0 ? imageUrl.trim() : null,
        },
      });

      return res.status(200).json(updated);
    } catch (error) {
      console.error("Error updating notice:", error);
      return res.status(500).json({ error: "Failed to update notice." });
    }
  }

  // DELETE notice
  if (req.method === "DELETE") {
    try {
      const existing = await prisma.notice.findUnique({
        where: { id: noticeId },
      });

      if (!existing) {
        return res.status(404).json({ error: "Notice not found." });
      }

      await prisma.notice.delete({
        where: { id: noticeId },
      });

      return res.status(200).json({ message: "Notice deleted successfully." });
    } catch (error) {
      console.error("Error deleting notice:", error);
      return res.status(500).json({ error: "Failed to delete notice." });
    }
  }

  res.setHeader("Allow", "GET, PUT, DELETE");
  return res.status(405).json({ error: `Method ${req.method} not allowed.` });
}
