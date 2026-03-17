"use client";

import {
  createContext,
  useContext,
  ReactNode,
  useRef,
  useCallback,
  useState,
} from "react";
import { usePusher } from "@/hooks/usePusher";
import { Toast } from "@/components/ui/Toast";
import type {
  PusherNewAlert,
  PusherStatusChange,
  PusherAlarmChange,
} from "@/types";

interface PusherContextValue {
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

const PusherContext = createContext<PusherContextValue>({
  soundEnabled: true,
  setSoundEnabled: () => {},
});

export function usePusherContext() {
  return useContext(PusherContext);
}

interface PusherProviderProps {
  children: ReactNode;
  onNewAlert?: (alert: PusherNewAlert) => void;
  onStatusChange?: (status: PusherStatusChange) => void;
  onAlarmChange?: (alarm: PusherAlarmChange) => void;
}

export function PusherProvider({
  children,
  onNewAlert,
  onStatusChange,
  onAlarmChange,
}: PusherProviderProps) {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toast, setToast] = useState<{
    message: string;
    type: "alert" | "success" | "info";
  } | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playAlarm = useCallback(() => {
    if (!soundEnabled) return;
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio("/alarm.mp3");
      }
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } catch {
      // Audio play may fail without user interaction
    }
  }, [soundEnabled]);

  usePusher("tripwire-alerts", "new-alert", (data) => {
    const alert = data as PusherNewAlert;
    playAlarm();
    setToast({
      message: `Intrusion detected! Alert #${alert.triggerCount}`,
      type: "alert",
    });
    onNewAlert?.(alert);
  });

  usePusher("tripwire-alerts", "status-change", (data) => {
    const status = data as PusherStatusChange;
    setToast({
      message: status.systemArmed ? "System armed" : "System disarmed",
      type: status.systemArmed ? "success" : "info",
    });
    onStatusChange?.(status);
  });

  usePusher("tripwire-alerts", "alarm-change", (data) => {
    const alarm = data as PusherAlarmChange;
    if (alarm.alarmActive) {
      setToast({
        message: `Alarm activated on ${alarm.deviceId}!`,
        type: "alert",
      });
    } else {
      setToast({ message: "Alarm stopped", type: "success" });
    }
    onAlarmChange?.(alarm);
  });

  usePusher("tripwire-alerts", "heartbeat", () => {
    // Heartbeat received - status will refresh automatically
  });

  return (
    <PusherContext.Provider value={{ soundEnabled, setSoundEnabled }}>
      {children}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </PusherContext.Provider>
  );
}
