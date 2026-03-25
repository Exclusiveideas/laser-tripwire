"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import type { AlertData } from "@/types";
import { formatDistanceToNow } from "date-fns";

interface LatestAlertProps {
  alert: AlertData | undefined;
  loading: boolean;
}

export function LatestAlert({ alert, loading }: LatestAlertProps) {
  const [fullscreen, setFullscreen] = useState(false);

  if (loading) {
    return (
      <Card>
        <div className="space-y-4">
          <div className="h-3 animate-shimmer rounded w-24" />
          <div className="h-64 animate-shimmer rounded-xl" />
        </div>
      </Card>
    );
  }

  if (!alert) {
    return (
      <Card>
        <span className="text-[11px] font-semibold text-muted uppercase tracking-[0.12em] font-heading">
          Latest Capture
        </span>
        <div className="flex flex-col items-center justify-center h-48 mt-4">
          <div className="w-16 h-16 rounded-2xl bg-surface-elevated border border-border flex items-center justify-center mb-4">
            <svg
              className="w-7 h-7 text-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </div>
          <p className="text-sm font-medium text-muted-light font-heading">
            No alerts recorded
          </p>
          <p className="text-xs text-muted mt-1">Monitoring for intrusions</p>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card className="overflow-hidden !p-0">
        <div className="p-6 pb-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-muted uppercase tracking-[0.12em] font-heading">
              Latest Capture
            </span>
            <span className="text-[11px] text-muted font-mono">
              {formatDistanceToNow(new Date(alert.timestamp), {
                addSuffix: true,
              })}
            </span>
          </div>
        </div>
        {alert.imageUrl ? (
          <div
            className="relative cursor-pointer group mx-4 mb-4 rounded-xl overflow-hidden"
            onClick={() => setFullscreen(true)}
          >
            <img
              src={alert.imageUrl}
              alt={`Security alert capture #${alert.triggerCount}`}
              className="w-full h-72 object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
            <div className="absolute bottom-4 left-4 flex items-center gap-3">
              <span className="bg-red text-white text-[11px] px-3 py-1 rounded-full font-semibold tracking-wide">
                ALERT #{alert.triggerCount}
              </span>
              <span className="text-white/60 text-[11px] font-mono">
                {alert.deviceId}
              </span>
            </div>
            <div className="absolute top-4 right-4 bg-black/40 backdrop-blur-sm text-white/70 text-[11px] px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              Click to expand
            </div>
          </div>
        ) : (
          <div className="mx-4 mb-4 rounded-xl bg-surface-elevated border border-border flex flex-col items-center justify-center h-72">
            <svg
              className="w-10 h-10 text-muted mb-3"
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
            <span className="bg-red text-white text-[11px] px-3 py-1 rounded-full font-semibold tracking-wide">
              ALERT #{alert.triggerCount}
            </span>
            <span className="text-muted text-[11px] font-mono mt-2">
              {alert.deviceId} — No image captured
            </span>
          </div>
        )}
      </Card>

      {fullscreen && alert.imageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-scale"
          onClick={() => setFullscreen(false)}
          role="dialog"
          aria-label="Alert image viewer"
        >
          <div className="relative max-w-5xl w-full">
            <img
              src={alert.imageUrl}
              alt={`Security alert capture #${alert.triggerCount}`}
              className="w-full h-auto rounded-2xl shadow-2xl"
            />
            <button
              onClick={() => setFullscreen(false)}
              className="absolute top-4 right-4 bg-white/10 backdrop-blur-md text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-white/20 transition-colors"
              aria-label="Close image viewer"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
            <div className="absolute bottom-4 left-4 bg-white/10 backdrop-blur-md text-white rounded-full px-4 py-2 text-sm font-mono">
              Alert #{alert.triggerCount} &mdash;{" "}
              {new Date(alert.timestamp).toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
