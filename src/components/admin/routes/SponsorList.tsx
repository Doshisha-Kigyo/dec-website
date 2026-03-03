import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import type { Sponsor } from "../../../types";
import { getDocuments, deleteDocument } from "../../../lib/firebase-client";

// TODO: Replace with Firestore data
const mockSponsors: Sponsor[] = [
  {
    id: "1",
    name: "テクノロジー株式会社",
    logoUrl: "https://via.placeholder.com/200x80?text=TechCo",
    websiteUrl: "https://example.com",
    description: "IT技術支援",
    tier: "gold",
    isActive: true,
    sortOrder: 1,
    createdAt: new Date("2025-09-01"),
    updatedAt: new Date("2026-02-15"),
  },
  {
    id: "2",
    name: "イノベーション合同会社",
    tier: "silver",
    isActive: true,
    sortOrder: 2,
    createdAt: new Date("2025-10-01"),
    updatedAt: new Date("2026-01-20"),
  },
];

const tierLabels: Record<Sponsor["tier"], string> = {
  platinum: "プラチナ",
  gold: "ゴールド",
  silver: "シルバー",
  bronze: "ブロンズ",
  partner: "パートナー",
};

const tierColors: Record<Sponsor["tier"], string> = {
  platinum: "bg-ink/10 text-ink",
  gold: "bg-gold/15 text-gold-text",
  silver: "bg-ink/5 text-ink-light",
  bronze: "bg-accent/10 text-accent-text",
  partner: "bg-blue-muted/10 text-blue-muted-text",
};

export function SponsorList() {
  const [sponsors, setSponsors] = useState<Sponsor[]>(mockSponsors);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Sponsor | null>(null);

  useEffect(() => {
    getDocuments<Sponsor>("sponsors").then((docs) => {
      if (docs.length > 0) setSponsors(docs as Sponsor[]);
    });
  }, []);

  const filtered = useMemo(() => {
    return sponsors
      .filter(
        (s) => !search || s.name.toLowerCase().includes(search.toLowerCase()),
      )
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [sponsors, search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteDocument("sponsors", deleteTarget.id);
    setSponsors((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <input
          type="search"
          placeholder="検索..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-lg border border-ink/10 bg-white px-3 py-1.5 text-sm text-ink placeholder:text-ink-light/40 focus:border-ink/20 focus:outline-none"
          aria-label="協賛企業を検索"
        />
        <Link
          to="/admin/sponsors/new"
          className="rounded-lg bg-ink px-4 py-1.5 text-sm font-medium text-paper transition-colors hover:bg-ink-light"
        >
          新規追加
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-ink/5 bg-white">
        <table className="w-full" aria-label="協賛企業一覧">
          <thead>
            <tr className="border-b border-ink/5">
              <th className="px-5 py-3 text-left text-xs font-medium text-ink-light">
                企業名
              </th>
              <th className="hidden px-5 py-3 text-left text-xs font-medium text-ink-light sm:table-cell">
                ティア
              </th>
              <th className="hidden px-5 py-3 text-left text-xs font-medium text-ink-light md:table-cell">
                ステータス
              </th>
              <th className="hidden px-5 py-3 text-left text-xs font-medium text-ink-light lg:table-cell">
                表示順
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
                  協賛企業が見つかりません
                </td>
              </tr>
            ) : (
              filtered.map((sponsor) => (
                <tr
                  key={sponsor.id}
                  className="transition-colors hover:bg-ink/[0.02]"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      {sponsor.logoUrl ? (
                        <img
                          src={sponsor.logoUrl}
                          alt={sponsor.name}
                          className="h-8 w-16 rounded object-contain"
                        />
                      ) : (
                        <div className="flex h-8 w-16 items-center justify-center rounded bg-ink/5 text-[10px] text-ink-light">
                          ロゴ
                        </div>
                      )}
                      <Link
                        to={`/admin/sponsors/${sponsor.id}/edit`}
                        className="text-sm font-medium text-ink hover:underline"
                      >
                        {sponsor.name}
                      </Link>
                    </div>
                  </td>
                  <td className="hidden px-5 py-3.5 sm:table-cell">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${tierColors[sponsor.tier]}`}
                    >
                      {tierLabels[sponsor.tier]}
                    </span>
                  </td>
                  <td className="hidden px-5 py-3.5 md:table-cell">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        sponsor.isActive
                          ? "bg-sage/15 text-sage-text"
                          : "bg-ink/5 text-ink-light"
                      }`}
                    >
                      {sponsor.isActive ? "有効" : "無効"}
                    </span>
                  </td>
                  <td className="hidden px-5 py-3.5 text-sm text-ink-light lg:table-cell">
                    {sponsor.sortOrder}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => setDeleteTarget(sponsor)}
                      className="text-xs text-ink-light/60 transition-colors hover:text-accent"
                      aria-label={`${sponsor.name}を削除`}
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
            <h3 className="mb-2 text-sm font-bold text-ink">協賛企業を削除</h3>
            <p className="mb-6 text-sm text-ink-light">
              「{deleteTarget.name}」を削除しますか？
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
