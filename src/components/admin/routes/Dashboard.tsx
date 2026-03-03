import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import type { DashboardStats, RecentUpdate, BuildStatus } from "../../../types";
import { triggerBuild } from "../../../lib/firebase-client";

// TODO: Replace with actual Firestore queries
const mockStats: DashboardStats = {
  articleCount: 12,
  eventCount: 5,
  memberCount: 24,
  sponsorCount: 8,
};

const mockUpdates: RecentUpdate[] = [
  {
    id: "1",
    type: "article",
    title: "起業部の活動紹介",
    action: "published",
    timestamp: new Date(Date.now() - 3600000),
    userName: "田中太郎",
  },
  {
    id: "2",
    type: "event",
    title: "スタートアップピッチ大会",
    action: "created",
    timestamp: new Date(Date.now() - 7200000),
    userName: "鈴木花子",
  },
  {
    id: "3",
    type: "member",
    title: "山田一郎",
    action: "updated",
    timestamp: new Date(Date.now() - 86400000),
    userName: "佐藤次郎",
  },
];

const typeLabels: Record<RecentUpdate["type"], string> = {
  article: "記事",
  event: "イベント",
  member: "メンバー",
  sponsor: "協賛企業",
};

const actionLabels: Record<RecentUpdate["action"], string> = {
  created: "作成",
  updated: "更新",
  published: "公開",
};

function StatCard({
  label,
  value,
  to,
}: {
  label: string;
  value: number;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="rounded-xl border border-ink/5 bg-white p-5 transition-colors hover:border-ink/10"
    >
      <p className="text-xs font-medium text-ink-light">{label}</p>
      <p className="mt-1 font-serif text-3xl font-bold text-ink">{value}</p>
    </Link>
  );
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>(mockStats);
  const [updates, setUpdates] = useState<RecentUpdate[]>(mockUpdates);
  const [buildStatus, setBuildStatus] = useState<BuildStatus>("idle");
  const lastBuildRef = useRef<number>(0);

  useEffect(() => {
    // TODO: Fetch from Firestore
    setStats(mockStats);
    setUpdates(mockUpdates);
  }, []);

  const handleBuild = useCallback(async () => {
    const now = Date.now();
    if (now - lastBuildRef.current < 60000) {
      alert("再ビルドは60秒に1回までです");
      return;
    }
    lastBuildRef.current = now;
    setBuildStatus("building");
    try {
      await triggerBuild();
      setBuildStatus("deployed");
    } catch {
      setBuildStatus("failed");
    }
  }, []);

  const formatRelative = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}分前`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}時間前`;
    return `${Math.floor(hours / 24)}日前`;
  };

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="ブログ記事"
          value={stats.articleCount}
          to="/admin/articles"
        />
        <StatCard
          label="イベント"
          value={stats.eventCount}
          to="/admin/events"
        />
        <StatCard
          label="メンバー"
          value={stats.memberCount}
          to="/admin/members"
        />
        <StatCard
          label="協賛企業"
          value={stats.sponsorCount}
          to="/admin/sponsors"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent updates */}
        <div className="lg:col-span-2">
          <h2 className="mb-4 text-sm font-bold text-ink">最近の更新</h2>
          <div className="rounded-xl border border-ink/5 bg-white">
            {updates.length === 0 ? (
              <p className="p-6 text-center text-sm text-ink-light">
                更新はありません
              </p>
            ) : (
              <ul className="divide-y divide-ink/5">
                {updates.map((update) => (
                  <li
                    key={update.id}
                    className="flex items-center gap-3 px-5 py-3.5"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {update.title}
                      </p>
                      <p className="text-xs text-ink-light">
                        {typeLabels[update.type]}を{actionLabels[update.action]}{" "}
                        - {update.userName}
                      </p>
                    </div>
                    <span className="flex-shrink-0 text-xs text-ink-light/60">
                      {formatRelative(update.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Quick actions + build */}
        <div className="space-y-6">
          <div>
            <h2 className="mb-4 text-sm font-bold text-ink">
              クイックアクション
            </h2>
            <div className="space-y-2">
              <Link
                to="/admin/articles/new"
                className="flex items-center gap-2 rounded-lg border border-ink/5 bg-white px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-ink/10"
              >
                <span className="text-ink-light">+</span>
                新しい記事を作成
              </Link>
              <Link
                to="/admin/events/new"
                className="flex items-center gap-2 rounded-lg border border-ink/5 bg-white px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-ink/10"
              >
                <span className="text-ink-light">+</span>
                新しいイベントを作成
              </Link>
            </div>
          </div>

          <div>
            <h2 className="mb-4 text-sm font-bold text-ink">サイトビルド</h2>
            <div className="rounded-xl border border-ink/5 bg-white p-5">
              <div className="mb-3 flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    buildStatus === "idle"
                      ? "bg-ink-light/20"
                      : buildStatus === "building"
                        ? "animate-pulse bg-gold"
                        : buildStatus === "deployed"
                          ? "bg-sage"
                          : "bg-accent"
                  }`}
                />
                <span className="text-xs text-ink-light">
                  {buildStatus === "idle" && "待機中"}
                  {buildStatus === "building" && "ビルド中..."}
                  {buildStatus === "deployed" && "デプロイ済み"}
                  {buildStatus === "failed" && "ビルド失敗"}
                </span>
              </div>
              <button
                onClick={handleBuild}
                disabled={buildStatus === "building"}
                className="w-full rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink-light disabled:opacity-40"
                type="button"
              >
                サイト再ビルド
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
