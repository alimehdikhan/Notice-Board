import React from "react";
import Link from "next/link";
import Badge from "./Badge";

interface Notice {
  id: number;
  title: string;
  body: string;
  category: "EXAM" | "EVENT" | "GENERAL";
  priority: "NORMAL" | "URGENT";
  publishDate: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

interface NoticeCardProps {
  notice: Notice;
  onDelete: (notice: Notice) => void;
  index?: number;
}

const categoryLabels: Record<string, string> = {
  EXAM: "Exam",
  EVENT: "Event",
  GENERAL: "General",
};

export default function NoticeCard({ notice, onDelete, index = 0 }: NoticeCardProps) {
  const isUrgent = notice.priority === "URGENT";
  const formattedDate = new Date(notice.publishDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div
      className={`glass rounded-2xl overflow-hidden card-hover animate-slide-up ${
        isUrgent ? "ring-1 ring-red-500/30 shadow-red-500/10 shadow-lg" : ""
      }`}
      style={{ animationDelay: `${index * 80}ms`, animationFillMode: "backwards" }}
      id={`notice-card-${notice.id}`}
    >
      {/* Image */}
      {notice.imageUrl && (
        <div className="relative h-44 overflow-hidden">
          <img
            src={notice.imageUrl}
            alt={notice.title}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          {isUrgent && (
            <div className="absolute top-3 right-3">
              <Badge variant="urgent" pulse>
                Urgent
              </Badge>
            </div>
          )}
        </div>
      )}

      <div className="p-5">
        {/* Badges */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          {!notice.imageUrl && isUrgent && (
            <Badge variant="urgent" pulse>
              Urgent
            </Badge>
          )}
          {!isUrgent && (
            <Badge variant="normal">Normal</Badge>
          )}
          <Badge variant={notice.category.toLowerCase() as "exam" | "event" | "general"}>
            {categoryLabels[notice.category]}
          </Badge>
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2 leading-snug">
          {notice.title}
        </h3>

        {/* Body */}
        <p className="text-surface-400 text-sm leading-relaxed mb-4 line-clamp-3">
          {notice.body}
        </p>

        {/* Date */}
        <div className="flex items-center gap-1.5 text-surface-500 text-xs mb-4">
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          {formattedDate}
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-3 border-t border-surface-700/50">
          <Link
            href={`/notices/${notice.id}/edit`}
            id={`edit-notice-${notice.id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-primary-500/10 text-primary-400 text-sm font-medium hover:bg-primary-500/20 transition-colors border border-primary-500/20"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            Edit
          </Link>
          <button
            onClick={() => onDelete(notice)}
            id={`delete-notice-${notice.id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-colors border border-red-500/20"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export type { Notice };
