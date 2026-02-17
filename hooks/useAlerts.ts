"use client";

import { useState, useEffect, useCallback } from "react";
import { AlertData, AlertsResponse } from "@/types";

export function useAlerts(limit = 50) {
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = useCallback(
    async (offset = 0, append = false) => {
      try {
        setLoading(true);
        const res = await fetch(`/api/alerts?limit=${limit}&offset=${offset}`);
        if (!res.ok) throw new Error("Failed to fetch alerts");
        const data: AlertsResponse = await res.json();
        setAlerts((prev) => (append ? [...prev, ...data.alerts] : data.alerts));
        setTotal(data.total);
        setHasMore(data.hasMore);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    },
    [limit]
  );

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const loadMore = () => {
    if (hasMore) fetchAlerts(alerts.length, true);
  };

  const addAlert = (alert: AlertData) => {
    setAlerts((prev) => [alert, ...prev]);
    setTotal((prev) => prev + 1);
  };

  const refresh = () => fetchAlerts();

  return { alerts, total, hasMore, loading, error, loadMore, addAlert, refresh };
}
