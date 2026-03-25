"use client";

import type { AlertData } from "@/types";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { Card } from "@/components/ui/Card";

interface AlertHistoryProps {
  alerts: AlertData[];
  loading: boolean;
}

export function AlertHistory({ alerts, loading }: AlertHistoryProps) {
  if (loading) {
    return (
      <Card>
        <div className="flex items-center justify-between mb-5">
          <div className="h-3 animate-shimmer rounded w-24" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-28 animate-shimmer rounded-xl" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-center justify-between mb-5">
        <span className="text-[11px] font-semibold text-muted uppercase tracking-[0.12em] font-heading">
          Recent Activity
        </span>
        <Link
          href="/alerts"
          className="inline-flex items-center gap-1.5 text-[11px] text-amber-dim hover:text-amber transition-colors font-semibold uppercase tracking-wider"
        >
          View all
          <svg
            className="w-3 h-3"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </Link>
      </div>
      {alerts.length === 0 ? (
        <p className="text-muted text-sm text-center py-10">
          No alerts recorded yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {alerts.slice(0, 10).map((alert) => (
            <div
              key={alert.id}
              className="group relative rounded-xl overflow-hidden cursor-pointer border border-transparent hover:border-amber/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-glow"
            >
              {alert.imageUrl ? (
                <img
                  src={alert.imageUrl}
                  alt={`Alert #${alert.triggerCount}`}
                  className="w-full h-28 object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-28 bg-surface-elevated flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-muted"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute bottom-1.5 left-2 right-2">
                <span className="text-white/80 text-[10px] font-mono leading-none">
                  {formatDistanceToNow(new Date(alert.timestamp), {
                    addSuffix: true,
                  })}
                </span>
              </div>
              <span className="absolute top-1.5 right-1.5 bg-amber/90 text-white text-[10px] px-1.5 py-0.5 rounded-full font-semibold">
                #{alert.triggerCount}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
