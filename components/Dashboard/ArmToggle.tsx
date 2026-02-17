"use client";

import { useState } from "react";

interface ArmToggleProps {
  armed: boolean;
  onToggle: (armed: boolean) => void;
}

export function ArmToggle({ armed, onToggle }: ArmToggleProps) {
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleToggle = async () => {
    if (armed && !showConfirm) {
      setShowConfirm(true);
      return;
    }

    setShowConfirm(false);
    setLoading(true);

    try {
      const endpoint = armed ? "/api/disarm" : "/api/arm";
      const res = await fetch(endpoint, { method: "POST" });
      if (res.ok) {
        onToggle(!armed);
      }
    } catch (error) {
      console.error("Toggle error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      {showConfirm && (
        <div className="flex items-center gap-2 animate-fade-in">
          <span className="text-amber text-xs font-semibold">Disarm?</span>
          <button
            onClick={handleToggle}
            className="text-xs bg-amber/15 hover:bg-amber/25 text-amber border border-amber/25 px-2.5 py-1 rounded-full transition-colors font-semibold"
          >
            Confirm
          </button>
          <button
            onClick={() => setShowConfirm(false)}
            className="text-xs bg-surface-elevated hover:bg-border text-muted-light px-2.5 py-1 rounded-full transition-colors"
          >
            Cancel
          </button>
        </div>
      )}
      {!showConfirm && (
        <button
          onClick={handleToggle}
          disabled={loading}
          className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300
            ${
              armed
                ? "bg-green/15 border border-green/25 shadow-glow-green/30"
                : "bg-surface-elevated border border-border"
            }
            ${loading ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
          aria-label={armed ? "Disarm system" : "Arm system"}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full transition-all duration-300
              ${armed ? "translate-x-6 bg-green shadow-glow-green/50" : "translate-x-1 bg-muted"}`}
          />
        </button>
      )}
      <span
        className={`text-[11px] font-semibold uppercase tracking-wider transition-colors duration-300 ${
          armed ? "text-green" : "text-muted"
        }`}
      >
        {loading ? "..." : armed ? "Armed" : "Disarmed"}
      </span>
    </div>
  );
}
