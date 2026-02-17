"use client";

import { ReactNode } from "react";

interface BadgeProps {
  variant?: "success" | "danger" | "warning" | "info";
  children: ReactNode;
  pulse?: boolean;
}

export function Badge({
  variant = "info",
  children,
  pulse = false,
}: BadgeProps) {
  const variants = {
    success: "bg-green/10 text-green border-green/20",
    danger: "bg-red/10 text-red border-red/20",
    warning: "bg-yellow/10 text-yellow border-yellow/20",
    info: "bg-amber/10 text-amber border-amber/20",
  };

  const dotColors = {
    success: "bg-green",
    danger: "bg-red",
    warning: "bg-yellow",
    info: "bg-amber",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${variants[variant]}`}
    >
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span
            className={`animate-status-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColors[variant]}`}
          />
          <span
            className={`relative inline-flex rounded-full h-1.5 w-1.5 ${dotColors[variant]}`}
          />
        </span>
      )}
      {children}
    </span>
  );
}
