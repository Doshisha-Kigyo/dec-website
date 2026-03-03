import { useState, useEffect } from "react";
import type { BuildStatus } from "../../../types";

interface StatusBarProps {
  lastSaved?: Date;
  buildStatus?: BuildStatus;
}

export function StatusBar({ lastSaved, buildStatus = "idle" }: StatusBarProps) {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const buildStatusConfig: Record<
    BuildStatus,
    { label: string; color: string }
  > = {
    idle: { label: "待機中", color: "bg-ink-light/20" },
    building: { label: "ビルド中...", color: "bg-gold/40" },
    deployed: { label: "デプロイ済", color: "bg-sage/30" },
    failed: { label: "失敗", color: "bg-accent/30" },
  };

  const { label: buildLabel, color: buildColor } =
    buildStatusConfig[buildStatus];

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("ja-JP", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      className="flex items-center gap-4 border-t border-ink/5 bg-paper px-6 py-2 text-[11px] text-ink-light"
      role="status"
      aria-label="ステータスバー"
    >
      {/* Connection */}
      <div className="flex items-center gap-1.5">
        <span
          className={`h-1.5 w-1.5 rounded-full ${isOnline ? "bg-sage" : "bg-accent"}`}
          aria-hidden="true"
        />
        {isOnline ? "オンライン" : "オフライン"}
      </div>

      {/* Last saved */}
      {lastSaved && (
        <div className="flex items-center gap-1.5">
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            aria-hidden="true"
          >
            <circle cx="6" cy="6" r="5" />
            <path d="M6 3v3l2 1" />
          </svg>
          最終保存: {formatTime(lastSaved)}
        </div>
      )}

      {/* Build status */}
      <div className="flex items-center gap-1.5">
        <span
          className={`inline-block h-1.5 w-1.5 rounded-full ${buildColor}`}
          aria-hidden="true"
        />
        {buildLabel}
      </div>
    </div>
  );
}
