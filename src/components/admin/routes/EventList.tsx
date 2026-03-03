import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import type { Event } from "../../../types";
import { getDocuments, deleteDocument } from "../../../lib/firebase-client";

// TODO: Replace with Firestore data
const mockEvents: Event[] = [
  {
    id: "1",
    title: "スタートアップピッチ大会 2026春",
    slug: "startup-pitch-2026-spring",
    description: "起業部員によるピッチ大会",
    content: "",
    eventDate: new Date("2026-04-15T14:00:00"),
    eventEndDate: new Date("2026-04-15T18:00:00"),
    location: "同志社大学 今出川キャンパス",
    locationUrl: "https://maps.google.com",
    isPublic: true,
    status: "published",
    createdAt: new Date("2026-02-01"),
    updatedAt: new Date("2026-02-28"),
  },
  {
    id: "2",
    title: "OB/OG交流会",
    slug: "obog-meetup",
    description: "卒業生との交流イベント",
    content: "",
    eventDate: new Date("2026-05-20T18:00:00"),
    location: "京都市内",
    isPublic: false,
    status: "draft",
    createdAt: new Date("2026-02-20"),
    updatedAt: new Date("2026-02-25"),
  },
];

export function EventList() {
  const [events, setEvents] = useState<Event[]>(mockEvents);
  const [filter, setFilter] = useState<"all" | "draft" | "published">("all");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);

  useEffect(() => {
    getDocuments<Event>("events").then((docs) => {
      if (docs.length > 0) setEvents(docs as Event[]);
    });
  }, []);

  const filtered = useMemo(() => {
    return events
      .filter((e) => filter === "all" || e.status === filter)
      .filter(
        (e) => !search || e.title.toLowerCase().includes(search.toLowerCase()),
      )
      .sort(
        (a, b) =>
          new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime(),
      );
  }, [events, filter, search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteDocument("events", deleteTarget.id);
    setEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const formatDate = (date: Date) =>
    new Date(date).toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const formatTime = (date: Date) =>
    new Date(date).toLocaleTimeString("ja-JP", {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          {(["all", "draft", "published"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === s
                  ? "bg-ink/5 text-ink"
                  : "text-ink-light hover:text-ink"
              }`}
              type="button"
            >
              {s === "all" ? "すべて" : s === "draft" ? "下書き" : "公開済"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="search"
            placeholder="検索..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-ink/10 bg-white px-3 py-1.5 text-sm text-ink placeholder:text-ink-light/40 focus:border-ink/20 focus:outline-none"
            aria-label="イベントを検索"
          />
          <Link
            to="/admin/events/new"
            className="rounded-lg bg-ink px-4 py-1.5 text-sm font-medium text-paper transition-colors hover:bg-ink-light"
          >
            新規作成
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-ink/5 bg-white">
        <table className="w-full" aria-label="イベント一覧">
          <thead>
            <tr className="border-b border-ink/5">
              <th className="px-5 py-3 text-left text-xs font-medium text-ink-light">
                タイトル
              </th>
              <th className="hidden px-5 py-3 text-left text-xs font-medium text-ink-light sm:table-cell">
                日時
              </th>
              <th className="hidden px-5 py-3 text-left text-xs font-medium text-ink-light md:table-cell">
                場所
              </th>
              <th className="hidden px-5 py-3 text-left text-xs font-medium text-ink-light lg:table-cell">
                ステータス
              </th>
              <th className="px-5 py-3 text-right text-xs font-medium text-ink-light">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-12 text-center text-sm text-ink-light"
                >
                  イベントが見つかりません
                </td>
              </tr>
            ) : (
              filtered.map((event) => (
                <tr
                  key={event.id}
                  className="transition-colors hover:bg-ink/[0.02]"
                >
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/admin/events/${event.slug}/edit`}
                      className="text-sm font-medium text-ink hover:underline"
                    >
                      {event.title}
                    </Link>
                  </td>
                  <td className="hidden px-5 py-3.5 text-sm text-ink-light sm:table-cell">
                    {formatDate(event.eventDate)} {formatTime(event.eventDate)}
                  </td>
                  <td className="hidden px-5 py-3.5 text-sm text-ink-light md:table-cell">
                    {event.location}
                  </td>
                  <td className="hidden px-5 py-3.5 lg:table-cell">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        event.status === "published"
                          ? "bg-sage/15 text-sage-text"
                          : "bg-ink/5 text-ink-light"
                      }`}
                    >
                      {event.status === "published" ? "公開" : "下書き"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => setDeleteTarget(event)}
                      className="text-xs text-ink-light/60 transition-colors hover:text-accent"
                      aria-label={`${event.title}を削除`}
                      type="button"
                    >
                      削除
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Delete confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/20"
          role="dialog"
          aria-modal="true"
          aria-label="削除確認"
        >
          <div className="mx-4 w-full max-w-sm rounded-xl bg-white p-6 shadow-lg">
            <h3 className="mb-2 text-sm font-bold text-ink">イベントを削除</h3>
            <p className="mb-6 text-sm text-ink-light">
              「{deleteTarget.title}」を削除しますか？
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-ink/10 px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-ink/5"
                type="button"
              >
                キャンセル
              </button>
              <button
                onClick={handleDelete}
                className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-accent-text"
                type="button"
              >
                削除する
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
