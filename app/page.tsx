"use client";

import { useCallback, useState, useEffect } from "react";
import { StatusCard } from "@/components/Dashboard/StatusCard";
import { StatsCard } from "@/components/Dashboard/StatsCard";
import { LatestAlert } from "@/components/Dashboard/LatestAlert";
import { AlertHistory } from "@/components/Dashboard/AlertHistory";
import { AlarmBanner } from "@/components/Dashboard/AlarmBanner";
import { ArmToggle } from "@/components/Dashboard/ArmToggle";
import {
  PusherProvider,
  usePusherContext,
} from "@/components/providers/PusherProvider";
import { useAlerts } from "@/hooks/useAlerts";
import { useStatus } from "@/hooks/useStatus";
import { useTheme } from "@/hooks/useTheme";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type {
  PusherNewAlert,
  PusherStatusChange,
  PusherAlarmChange,
  AlertData,
  AlarmStateData,
} from "@/types";

function DashboardShell() {
  const { alerts, loading: alertsLoading, addAlert } = useAlerts();
  const {
    status,
    loading: statusLoading,
    updateStatus,
    refresh: refreshStatus,
  } = useStatus();
  const [alarm, setAlarm] = useState<AlarmStateData | null>(null);

  useEffect(() => {
    fetch("/api/alarm/active")
      .then((res) => res.json())
      .then((data: AlarmStateData | { alarmActive: false }) => {
        if (data.alarmActive) setAlarm(data as AlarmStateData);
      })
      .catch(console.error);
  }, []);

  const handleNewAlert = useCallback(
    (pusherAlert: PusherNewAlert) => {
      const alertData: AlertData = {
        id: pusherAlert.id,
        timestamp: pusherAlert.timestamp,
        triggerCount: pusherAlert.triggerCount,
        deviceId: "esp32-cam-01",
        imageUrl: pusherAlert.imageUrl,
        acknowledged: false,
        createdAt: pusherAlert.timestamp,
        updatedAt: pusherAlert.timestamp,
      };
      addAlert(alertData);
      refreshStatus();
    },
    [addAlert, refreshStatus],
  );

  const handleStatusChange = useCallback(
    (change: PusherStatusChange) => {
      updateStatus({
        online: change.online,
        systemArmed: change.systemArmed,
      });
    },
    [updateStatus],
  );

  const handleAlarmChange = useCallback((change: PusherAlarmChange) => {
    if (change.alarmActive) {
      setAlarm({
        deviceId: change.deviceId,
        alarmActive: true,
        triggeredAt: change.triggeredAt,
        stoppedAt: null,
        triggerCount: 0,
      });
    } else {
      setAlarm(null);
    }
  }, []);

  const handleStopAlarm = useCallback(async (deviceId: string) => {
    const res = await fetch("/api/alarm/stop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ device_id: deviceId }),
    });
    if (!res.ok) throw new Error("Failed to stop alarm");
    setAlarm(null);
  }, []);

  return (
    <PusherProvider
      onNewAlert={handleNewAlert}
      onStatusChange={handleStatusChange}
      onAlarmChange={handleAlarmChange}
    >
      <DashboardContent
        alerts={alerts}
        alertsLoading={alertsLoading}
        status={status}
        statusLoading={statusLoading}
        updateStatus={updateStatus}
        alarm={alarm}
        onStopAlarm={handleStopAlarm}
      />
    </PusherProvider>
  );
}

function DashboardContent({
  alerts,
  alertsLoading,
  status,
  statusLoading,
  updateStatus,
  alarm,
  onStopAlarm,
}: {
  alerts: AlertData[];
  alertsLoading: boolean;
  status: ReturnType<typeof useStatus>["status"];
  statusLoading: boolean;
  updateStatus: ReturnType<typeof useStatus>["updateStatus"];
  alarm: AlarmStateData | null;
  onStopAlarm: (deviceId: string) => Promise<void>;
}) {
  const { soundEnabled, setSoundEnabled } = usePusherContext();
  const { theme, toggle: toggleTheme } = useTheme();

  const handleTestTrigger = async () => {
    try {
      await fetch("/api/test/trigger", { method: "POST" });
    } catch (error) {
      console.error("Test trigger failed:", error);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber/10 border border-amber/20 flex items-center justify-center">
              <svg
                className="w-4 h-4 text-amber"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground font-heading tracking-tight leading-none">
                Laser Tripwire
              </h1>
              <p className="text-[10px] text-muted uppercase tracking-[0.15em] mt-0.5">
                Security Monitor
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-surface-elevated transition-all duration-200"
              title={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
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
            {soundEnabled ? (
              <button
                key="sound-on"
                onClick={() => setSoundEnabled(false)}
                className="p-2 rounded-xl transition-all duration-200 border text-amber bg-amber/10 border-amber/20"
                title="Mute alerts"
                aria-label="Mute alerts"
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
                    d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                  />
                </svg>
              </button>
            ) : (
              <button
                key="sound-off"
                onClick={() => setSoundEnabled(true)}
                className="relative p-2 rounded-xl transition-all duration-200 border text-muted border-border bg-surface-elevated"
                title="Unmute alerts"
                aria-label="Unmute alerts"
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
                    d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-6 h-0.5 bg-red rounded-full rotate-45" />
                </div>
              </button>
            )}
            <div className="h-5 w-px bg-border mx-1" />
            <ArmToggle
              armed={status?.systemArmed ?? true}
              onToggle={(armed) => updateStatus({ systemArmed: armed })}
            />
          </div>
        </div>
      </header>

      {/* Main Content - Bento Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Alarm Banner */}
        <div className="mb-4">
          <AlarmBanner alarm={alarm} onStop={onStopAlarm} />
        </div>

        {/* Top Row: Status + Stats + Device Info */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4">
          <div
            className="md:col-span-5 animate-fade-in"
            style={{ animationDelay: "0ms" }}
          >
            <StatusCard status={status} loading={statusLoading} />
          </div>
          <div
            className="md:col-span-4 animate-fade-in"
            style={{ animationDelay: "60ms" }}
          >
            <StatsCard
              status={status}
              latestAlert={alerts[0]}
              loading={statusLoading}
            />
          </div>
          <div
            className="md:col-span-3 animate-fade-in"
            style={{ animationDelay: "120ms" }}
          >
            <Card>
              <span className="text-[11px] font-semibold text-muted uppercase tracking-[0.12em] font-heading">
                Device
              </span>
              {statusLoading ? (
                <div className="mt-5 space-y-4">
                  <div className="h-3 animate-shimmer rounded w-24" />
                  <div className="h-3 animate-shimmer rounded w-32" />
                  <div className="h-3 animate-shimmer rounded w-28" />
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <div>
                    <span className="text-muted text-[10px] uppercase tracking-wider">
                      ID
                    </span>
                    <p className="text-foreground text-sm font-mono mt-0.5">
                      {status?.device?.id ?? "N/A"}
                    </p>
                  </div>
                  <div className="h-px bg-border" />
                  <div>
                    <span className="text-muted text-[10px] uppercase tracking-wider">
                      WiFi Signal
                    </span>
                    <p className="text-muted-light text-sm font-mono mt-0.5">
                      {status?.device?.wifiStrength
                        ? `${status.device.wifiStrength} dBm`
                        : "N/A"}
                    </p>
                  </div>
                  <div className="h-px bg-border" />
                  <div>
                    <span className="text-muted text-[10px] uppercase tracking-wider">
                      Uptime
                    </span>
                    <p className="text-muted-light text-sm font-mono mt-0.5">
                      {status?.device?.uptime
                        ? formatUptime(status.device.uptime)
                        : "N/A"}
                    </p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* Middle Row: Latest Alert (hero) */}
        <div
          className="mb-4 animate-fade-in"
          style={{ animationDelay: "180ms" }}
        >
          <LatestAlert alert={alerts[0]} loading={alertsLoading} />
        </div>

        {/* Bottom Row: Alert History */}
        <div className="animate-fade-in" style={{ animationDelay: "240ms" }}>
          <AlertHistory alerts={alerts} loading={alertsLoading} />
        </div>

        {/* Test Trigger */}
        <div className="flex justify-center pt-6 pb-8">
          <Button variant="ghost" size="sm" onClick={handleTestTrigger}>
            Simulate Test Alert
          </Button>
        </div>
      </main>
    </div>
  );
}

function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function Home() {
  return <DashboardShell />;
}
