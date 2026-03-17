"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/Button";
import type { AlarmStateData } from "@/types";

interface AlarmBannerProps {
  alarm: AlarmStateData | null;
  onStop: (deviceId: string) => Promise<void>;
}

export function AlarmBanner({ alarm, onStop }: AlarmBannerProps) {
  const [stopping, setStopping] = useState(false);
  const [stopped, setStopped] = useState(false);

  if (!alarm?.alarmActive && !stopped) return null;

  if (stopped) {
    return (
      <div className="rounded-xl border border-green/30 bg-green/5 p-4 animate-fade-in">
        <div className="flex items-center justify-center gap-2 text-green">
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
              d="M5 13l4 4L19 7"
            />
          </svg>
          <span className="text-sm font-semibold">Alarm Stopped</span>
        </div>
      </div>
    );
  }

  const handleStop = async () => {
    if (!alarm) return;
    setStopping(true);
    try {
      await onStop(alarm.deviceId);
      setStopped(true);
      setTimeout(() => setStopped(false), 4000);
    } catch {
      setStopping(false);
    }
  };

  const triggeredTime = alarm?.triggeredAt
    ? format(new Date(alarm.triggeredAt), "h:mm:ss a")
    : "Unknown";

  return (
    <div className="rounded-xl border-2 border-red/50 bg-red/5 p-5 animate-fade-in alarm-pulse">
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red" />
          </span>
          <span className="text-sm font-bold text-red uppercase tracking-wider">
            Active Alarm
          </span>
          <span className="text-muted text-xs">—</span>
          <span className="text-xs text-muted font-mono">
            {alarm?.deviceId}
          </span>
        </div>

        <p className="text-xs text-muted">
          Triggered at {triggeredTime} · Trigger #{alarm?.triggerCount}
        </p>

        <Button
          variant="danger"
          size="lg"
          loading={stopping}
          onClick={handleStop}
          className="w-full max-w-xs text-base"
        >
          Stop Alarm
        </Button>

        <p className="text-[10px] text-muted uppercase tracking-wider">
          The buzzer will continue until you stop it
        </p>
      </div>
    </div>
  );
}
