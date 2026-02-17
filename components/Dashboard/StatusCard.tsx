"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { SystemStatus } from "@/types";
import { formatDistanceToNow } from "date-fns";

interface StatusCardProps {
  status: SystemStatus | null;
  loading: boolean;
}

export function StatusCard({ status, loading }: StatusCardProps) {
  if (loading) {
    return (
      <Card accent="amber">
        <div className="space-y-5">
          <div className="h-3 animate-shimmer rounded w-20" />
          <div className="h-12 animate-shimmer rounded w-28" />
          <div className="h-3 animate-shimmer rounded w-32" />
        </div>
      </Card>
    );
  }

  const isOnline = status?.online ?? false;

  return (
    <Card accent={isOnline ? "green" : "red"}>
      <div className="flex items-start justify-between mb-6">
        <span className="text-[11px] font-semibold text-muted uppercase tracking-[0.12em] font-heading">
          System Status
        </span>
        <Badge variant={isOnline ? "success" : "danger"} pulse={isOnline}>
          {isOnline ? "Online" : "Offline"}
        </Badge>
      </div>
      <div className="mb-6">
        <div
          className={`stat-display text-5xl ${isOnline ? "text-green" : "text-red"}`}
        >
          {status?.systemArmed ? "ARMED" : "STANDBY"}
        </div>
        <p className="text-muted text-sm mt-2">
          {status?.systemArmed
            ? "System is actively monitoring"
            : "System is in standby mode"}
        </p>
      </div>
      <div className="pt-4 border-t border-border">
        <div className="flex items-center justify-between">
          <span className="text-muted text-xs">Last Heartbeat</span>
          <span className="text-muted-light text-xs font-mono">
            {status?.lastHeartbeat
              ? formatDistanceToNow(new Date(status.lastHeartbeat), {
                  addSuffix: true,
                })
              : "Never"}
          </span>
        </div>
      </div>
    </Card>
  );
}
