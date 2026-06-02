import React, { useState } from "react";
import { useRouter } from "next/router";
import type { Notice } from "./NoticeCard";

interface NoticeFormProps {
  notice?: Notice;
  isEditing?: boolean;
}

interface FormErrors {
  [key: string]: string;
}

export default function NoticeForm({ notice, isEditing = false }: NoticeFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState("");

  const [formData, setFormData] = useState({
    title: notice?.title || "",
    body: notice?.body || "",
    category: notice?.category || "GENERAL",
    priority: notice?.priority || "NORMAL",
    publishDate: notice?.publishDate
      ? new Date(notice.publishDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    imageUrl: notice?.imageUrl || "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error on change
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validateClient = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required.";
    } else if (formData.title.trim().length > 255) {
      newErrors.title = "Title must be 255 characters or fewer.";
    }

    if (!formData.body.trim()) {
      newErrors.body = "Body is required.";
    }

    if (!formData.publishDate) {
      newErrors.publishDate = "Publish date is required.";
    }

    if (formData.imageUrl.trim()) {
      try {
        new URL(formData.imageUrl);
      } catch {
        newErrors.imageUrl = "Please enter a valid URL.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");

    if (!validateClient()) return;

    setIsSubmitting(true);

    try {
      const url = isEditing
        ? `/api/notices/${notice?.id}`
        : "/api/notices";

      const res = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          imageUrl: formData.imageUrl.trim() || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        if (data.errors) {
          const serverErrors: FormErrors = {};
          data.errors.forEach((err: { field: string; message: string }) => {
            serverErrors[err.field] = err.message;
          });
          setErrors(serverErrors);
        } else {
          setServerError(data.error || "Something went wrong.");
        }
        return;
      }

      router.push("/");
    } catch {
      setServerError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in" id="notice-form">
      {serverError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm" id="server-error">
          {serverError}
        </div>
      )}

      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-surface-300 mb-2">
          Title <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Enter notice title"
          className={`w-full px-4 py-3 rounded-xl bg-surface-800/50 border text-white placeholder-surface-500 transition-colors ${
            errors.title
              ? "border-red-500/50 bg-red-500/5"
              : "border-surface-700/50 hover:border-surface-600"
          }`}
          maxLength={255}
        />
        {errors.title && (
          <p className="mt-1.5 text-sm text-red-400 animate-slide-down">{errors.title}</p>
        )}
      </div>

      {/* Body */}
      <div>
        <label htmlFor="body" className="block text-sm font-medium text-surface-300 mb-2">
          Body <span className="text-red-400">*</span>
        </label>
        <textarea
          id="body"
          name="body"
          value={formData.body}
          onChange={handleChange}
          placeholder="Enter notice body"
          rows={5}
          className={`w-full px-4 py-3 rounded-xl bg-surface-800/50 border text-white placeholder-surface-500 transition-colors resize-y ${
            errors.body
              ? "border-red-500/50 bg-red-500/5"
              : "border-surface-700/50 hover:border-surface-600"
          }`}
        />
        {errors.body && (
          <p className="mt-1.5 text-sm text-red-400 animate-slide-down">{errors.body}</p>
        )}
      </div>

      {/* Category and Priority row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Category */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-surface-300 mb-2">
            Category
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl bg-surface-800/50 border border-surface-700/50 text-white hover:border-surface-600 transition-colors appearance-none cursor-pointer"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3E%3C/svg%3E")`,
              backgroundPosition: "right 0.75rem center",
              backgroundRepeat: "no-repeat",
              backgroundSize: "1.25rem",
            }}
          >
            <option value="GENERAL">General</option>
            <option value="EXAM">Exam</option>
            <option value="EVENT">Event</option>
          </select>
        </div>

        {/* Priority */}
        <div>
          <label className="block text-sm font-medium text-surface-300 mb-2">
            Priority
          </label>
          <div className="flex gap-3">
            <label
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                formData.priority === "NORMAL"
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  : "bg-surface-800/50 border-surface-700/50 text-surface-400 hover:border-surface-600"
              }`}
            >
              <input
                type="radio"
                name="priority"
                value="NORMAL"
                checked={formData.priority === "NORMAL"}
                onChange={handleChange}
                className="sr-only"
              />
              <span className="text-sm font-medium">Normal</span>
            </label>
            <label
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                formData.priority === "URGENT"
                  ? "bg-red-500/10 border-red-500/30 text-red-400"
                  : "bg-surface-800/50 border-surface-700/50 text-surface-400 hover:border-surface-600"
              }`}
            >
              <input
                type="radio"
                name="priority"
                value="URGENT"
                checked={formData.priority === "URGENT"}
                onChange={handleChange}
                className="sr-only"
              />
              <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
              <span className="text-sm font-medium">Urgent</span>
            </label>
          </div>
        </div>
      </div>

      {/* Publish Date */}
      <div>
        <label htmlFor="publishDate" className="block text-sm font-medium text-surface-300 mb-2">
          Publish Date
        </label>
        <input
          type="date"
          id="publishDate"
          name="publishDate"
          value={formData.publishDate}
          onChange={handleChange}
          className={`w-full px-4 py-3 rounded-xl bg-surface-800/50 border text-white transition-colors ${
            errors.publishDate
              ? "border-red-500/50 bg-red-500/5"
              : "border-surface-700/50 hover:border-surface-600"
          }`}
        />
        {errors.publishDate && (
          <p className="mt-1.5 text-sm text-red-400 animate-slide-down">{errors.publishDate}</p>
        )}
      </div>

      {/* Image URL (Bonus) */}
      <div>
        <label htmlFor="imageUrl" className="block text-sm font-medium text-surface-300 mb-2">
          Image URL <span className="text-surface-500 font-normal">(optional)</span>
        </label>
        <input
          type="url"
          id="imageUrl"
          name="imageUrl"
          value={formData.imageUrl}
          onChange={handleChange}
          placeholder="https://example.com/image.jpg"
          className={`w-full px-4 py-3 rounded-xl bg-surface-800/50 border text-white placeholder-surface-500 transition-colors ${
            errors.imageUrl
              ? "border-red-500/50 bg-red-500/5"
              : "border-surface-700/50 hover:border-surface-600"
          }`}
        />
        {errors.imageUrl && (
          <p className="mt-1.5 text-sm text-red-400 animate-slide-down">{errors.imageUrl}</p>
        )}
        {formData.imageUrl && !errors.imageUrl && (
          <div className="mt-3 rounded-xl overflow-hidden border border-surface-700/50 max-h-48">
            <img
              src={formData.imageUrl}
              alt="Preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        )}
      </div>

      {/* Submit */}
      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="px-6 py-3 rounded-xl bg-surface-700/50 text-surface-300 font-medium hover:bg-surface-700 transition-colors border border-surface-600/50"
          id="form-cancel-btn"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white font-medium hover:from-primary-500 hover:to-primary-400 transition-all shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
          id="form-submit-btn"
        >
          {isSubmitting ? (
            <span className="inline-flex items-center justify-center gap-2">
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              {isEditing ? "Saving..." : "Creating..."}
            </span>
          ) : (
            <span>{isEditing ? "Save Changes" : "Create Notice"}</span>
          )}
        </button>
      </div>
    </form>
  );
}
