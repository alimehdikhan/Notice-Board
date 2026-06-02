import React from "react";

type BadgeVariant = "urgent" | "normal" | "exam" | "event" | "general";

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
  pulse?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  urgent:
    "bg-red-500/20 text-red-400 border-red-500/30 ring-1 ring-red-500/20",
  normal:
    "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  exam:
    "bg-blue-500/20 text-blue-400 border-blue-500/30",
  event:
    "bg-purple-500/20 text-purple-400 border-purple-500/30",
  general:
    "bg-slate-500/20 text-slate-400 border-slate-500/30",
};

export default function Badge({ variant, children, pulse = false }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border tracking-wide uppercase ${variantStyles[variant]} ${
        pulse ? "animate-pulse-urgent" : ""
      }`}
    >
      {variant === "urgent" && (
        <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
      )}
      {children}
    </span>
  );
}
