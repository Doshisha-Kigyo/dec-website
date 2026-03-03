import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import type { Article } from "../../../types";
import { getDocuments, deleteDocument } from "../../../lib/firebase-client";

type StatusFilter = "all" | "draft" | "published";

// TODO: Replace with Firestore data
const mockArticles: Article[] = [
  {
    id: "1",
    title: "起業部の活動紹介 - 2026年度のビジョン",
    slug: "about-dec-2026",
    content: "",
    excerpt: "同志社起業部の2026年度の活動方針と目標について",
    tags: ["活動報告"],
    status: "published",
    authorId: "user1",
    authorName: "田中太郎",
    createdAt: new Date("2026-01-15"),
    updatedAt: new Date("2026-02-20"),
    publishedAt: new Date("2026-02-20"),
  },
  {
    id: "2",
    title: "スタートアップイベント参加レポート",
    slug: "startup-event-report",
    content: "",
    excerpt: "",
    tags: ["イベント"],
    status: "draft",
    authorId: "user2",
    authorName: "鈴木花子",
    createdAt: new Date("2026-02-25"),
    updatedAt: new Date("2026-02-28"),
  },
];

function StatusBadge({ status }: { status: Article["status"] }) {
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
        status === "published"
          ? "bg-sage/15 text-sage-text"
          : "bg-ink/5 text-ink-light"
      }`}
    >
      {status === "published" ? "公開" : "下書き"}
    </span>
  );
}

export function ArticleList() {
  const [articles, setArticles] = useState<Article[]>(mockArticles);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Article | null>(null);

  useEffect(() => {
    // TODO: Fetch from Firestore
    getDocuments<Article>("articles").then((docs) => {
      if (docs.length > 0) setArticles(docs as Article[]);
    });
  }, []);

  const filtered = useMemo(() => {
    return articles
      .filter((a) => filter === "all" || a.status === filter)
      .filter(
        (a) =>
          !search ||
          a.title.toLowerCase().includes(search.toLowerCase()) ||
          a.authorName.toLowerCase().includes(search.toLowerCase()),
      )
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
  }, [articles, filter, search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteDocument("articles", deleteTarget.id);
    setArticles((prev) => prev.filter((a) => a.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const formatDate = (date: Date) =>
    new Date(date).toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "short",
      day: "numeric",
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
            aria-label="記事を検索"
          />
          <Link
            to="/admin/articles/new"
            className="rounded-lg bg-ink px-4 py-1.5 text-sm font-medium text-paper transition-colors hover:bg-ink-light"
          >
            新規作成
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-ink/5 bg-white">
        <table className="w-full" aria-label="ブログ記事一覧">
          <thead>
            <tr className="border-b border-ink/5">
              <th className="px-5 py-3 text-left text-xs font-medium text-ink-light">
                タイトル
              </th>
              <th className="hidden px-5 py-3 text-left text-xs font-medium text-ink-light sm:table-cell">
                ステータス
              </th>
              <th className="hidden px-5 py-3 text-left text-xs font-medium text-ink-light md:table-cell">
                著者
              </th>
              <th className="hidden px-5 py-3 text-left text-xs font-medium text-ink-light lg:table-cell">
                更新日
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
                  記事が見つかりません
                </td>
              </tr>
            ) : (
              filtered.map((article) => (
                <tr
                  key={article.id}
                  className="transition-colors hover:bg-ink/[0.02]"
                >
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/admin/articles/${article.slug}/edit`}
                      className="text-sm font-medium text-ink hover:underline"
                    >
                      {article.title}
                    </Link>
                    <span className="ml-2 sm:hidden">
                      <StatusBadge status={article.status} />
                    </span>
                  </td>
                  <td className="hidden px-5 py-3.5 sm:table-cell">
                    <StatusBadge status={article.status} />
                  </td>
                  <td className="hidden px-5 py-3.5 text-sm text-ink-light md:table-cell">
                    {article.authorName}
                  </td>
                  <td className="hidden px-5 py-3.5 text-sm text-ink-light lg:table-cell">
                    {formatDate(article.updatedAt)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => setDeleteTarget(article)}
                      className="text-xs text-ink-light/60 transition-colors hover:text-accent"
                      aria-label={`${article.title}を削除`}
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
            <h3 className="mb-2 text-sm font-bold text-ink">記事を削除</h3>
            <p className="mb-6 text-sm text-ink-light">
              「{deleteTarget.title}」を削除しますか？この操作は元に戻せません。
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
