"use client";

import { Card } from "@/components/ui/Card";
import type { SystemStatus, AlertData } from "@/types";
import { formatDistanceToNow } from "date-fns";

interface StatsCardProps {
  status: SystemStatus | null;
  latestAlert: AlertData | undefined;
  loading: boolean;
}

export function StatsCard({ status, latestAlert, loading }: StatsCardProps) {
  if (loading) {
    return (
      <Card>
        <div className="space-y-5">
          <div className="h-3 animate-shimmer rounded w-20" />
          <div className="h-14 animate-shimmer rounded w-20" />
          <div className="h-3 animate-shimmer rounded w-28" />
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <span className="text-[11px] font-semibold text-muted uppercase tracking-[0.12em] font-heading">
        Alert Stats
      </span>
      <div className="mt-5 flex items-end gap-4">
        <div>
          <div className="stat-display text-6xl text-foreground">
            {status?.totalAlerts ?? 0}
          </div>
          <p className="text-muted text-xs mt-1.5">Total alerts</p>
        </div>
        <div className="pb-1">
          <div className="stat-display text-3xl text-amber">
            {status?.alertsToday ?? 0}
          </div>
          <p className="text-muted text-xs mt-1">Today</p>
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
        <span className="text-muted text-xs">Last trigger</span>
        <span className="text-muted-light text-xs font-mono">
          {latestAlert
            ? formatDistanceToNow(new Date(latestAlert.timestamp), {
                addSuffix: true,
              })
            : "None"}
        </span>
      </div>
    </Card>
  );
}
