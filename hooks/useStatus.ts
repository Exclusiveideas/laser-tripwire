"use client";

import { useState, useEffect, useCallback } from "react";
import { SystemStatus } from "@/types";

export function useStatus() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/status");
      if (!res.ok) throw new Error("Failed to fetch status");
      const data: SystemStatus = await res.json();
      setStatus(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  const updateStatus = (partial: Partial<SystemStatus>) => {
    setStatus((prev) => (prev ? { ...prev, ...partial } : null));
  };

  return { status, loading, error, refresh: fetchStatus, updateStatus };
}
