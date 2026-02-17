"use client";

import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  accent?: "amber" | "red" | "green" | "none";
}

export function Card({ children, className = "", accent = "none" }: CardProps) {
  const accentStyles = {
    amber: "card-accent-amber",
    red: "card-accent-red",
    green: "card-accent-green",
    none: "",
  };

  return (
    <div
      className={`bg-surface border border-border rounded-2xl p-6 shadow-card transition-all duration-200 hover:shadow-card-hover ${accentStyles[accent]} ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center justify-between mb-5 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h3
      className={`text-[11px] font-semibold text-muted uppercase tracking-[0.12em] font-heading ${className}`}
    >
      {children}
    </h3>
  );
}
