"use client";

import { useState } from "react";
import { useAlerts } from "@/hooks/useAlerts";
import { useTheme } from "@/hooks/useTheme";
import { Button } from "@/components/ui/Button";
import type { AlertData } from "@/types";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

export default function AlertsPage() {
  const { alerts, total, hasMore, loading, loadMore } = useAlerts();
  const [selectedAlert, setSelectedAlert] = useState<AlertData | null>(null);
  const { theme, toggle: toggleTheme } = useTheme();

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-surface-elevated transition-all duration-200"
              aria-label="Back to dashboard"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </Link>
            <div>
              <h1 className="text-sm font-bold text-foreground font-heading tracking-tight leading-none">
                Alert History
              </h1>
              <p className="text-[10px] text-muted uppercase tracking-[0.15em] mt-0.5">
                {total} total events
              </p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-surface-elevated transition-all duration-200"
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
          >
            {theme === "dark" ? (
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            ) : (
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="border-b border-border bg-surface/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-amber" />
            <span className="text-[11px] text-muted-light font-mono">
              <span className="stat-display text-lg text-foreground mr-1">
                {total}
              </span>
              total
            </span>
          </div>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red" />
            <span className="text-[11px] text-muted-light font-mono">
              <span className="stat-display text-lg text-foreground mr-1">
                {alerts.filter((a) => !a.acknowledged).length}
              </span>
              unreviewed
            </span>
          </div>
        </div>
      </div>

      {/* Alert Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading && alerts.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i}>
                <div className="h-52 animate-shimmer rounded-2xl border border-border" />
              </div>
            ))}
          </div>
        ) : alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted">
            <div className="w-20 h-20 rounded-2xl bg-surface border border-border flex items-center justify-center mb-5">
              <svg
                className="w-9 h-9 text-muted"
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
            <p className="text-base font-semibold font-heading text-muted-light">
              No alerts recorded
            </p>
            <p className="text-sm mt-1 text-muted">
              The system is monitoring for intrusions
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {alerts.map((alert, index) => (
                <div
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  className="bg-surface border border-border rounded-2xl overflow-hidden cursor-pointer group hover:border-amber/20 hover:-translate-y-1 transition-all duration-300 shadow-card hover:shadow-glow animate-fade-in"
                  style={{
                    animationDelay: `${Math.min(index * 40, 320)}ms`,
                  }}
                >
                  <div className="relative">
                    {alert.imageUrl ? (
                      <img
                        src={alert.imageUrl}
                        alt={`Security alert #${alert.triggerCount}`}
                        className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-48 bg-surface-elevated flex items-center justify-center">
                        <svg
                          className="w-8 h-8 text-muted"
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
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />
                    <span className="absolute top-3 right-3 bg-amber/90 text-white text-[10px] px-2 py-0.5 rounded-full font-semibold tracking-wide">
                      #{alert.triggerCount}
                    </span>
                    <div className="absolute bottom-3 left-3">
                      <span className="text-white/90 text-[11px] font-mono">
                        {formatDistanceToNow(new Date(alert.timestamp), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between border-t border-border">
                    <span className="text-[11px] text-muted font-mono">
                      {alert.deviceId}
                    </span>
                    <svg
                      className="w-3.5 h-3.5 text-muted group-hover:text-amber transition-colors"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                      />
                    </svg>
                  </div>
                </div>
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center mt-10">
                <Button variant="ghost" onClick={loadMore} loading={loading}>
                  Load More
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Fullscreen Modal */}
      {selectedAlert && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-scale"
          onClick={() => setSelectedAlert(null)}
          role="dialog"
          aria-label="Alert image viewer"
        >
          <div className="relative max-w-5xl w-full">
            {selectedAlert.imageUrl ? (
              <img
                src={selectedAlert.imageUrl}
                alt={`Security alert #${selectedAlert.triggerCount}`}
                className="w-full h-auto rounded-2xl shadow-2xl"
              />
            ) : (
              <div className="w-full h-96 bg-surface rounded-2xl shadow-2xl flex flex-col items-center justify-center">
                <svg
                  className="w-12 h-12 text-muted mb-3"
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
                <span className="text-muted text-sm">No image captured</span>
              </div>
            )}
            <button
              onClick={() => setSelectedAlert(null)}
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
              Alert #{selectedAlert.triggerCount} &mdash;{" "}
              {new Date(selectedAlert.timestamp).toLocaleString()} &mdash;{" "}
              {selectedAlert.deviceId}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
