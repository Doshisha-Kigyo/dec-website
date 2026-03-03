import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import type { Member } from "../../../types";
import { getDocuments, deleteDocument } from "../../../lib/firebase-client";

// TODO: Replace with Firestore data
const mockMembers: Member[] = [
  {
    id: "1",
    name: "田中太郎",
    nameEn: "Taro Tanaka",
    role: "代表",
    bio: "同志社大学商学部4年",
    photoUrl: "https://via.placeholder.com/100",
    memberType: "executive",
    socialLinks: { twitter: "https://twitter.com/example" },
    sortOrder: 1,
    isPublic: true,
    createdAt: new Date("2025-04-01"),
    updatedAt: new Date("2026-02-15"),
  },
  {
    id: "2",
    name: "鈴木花子",
    role: "副代表",
    bio: "同志社大学経済学部3年",
    memberType: "executive",
    socialLinks: {},
    sortOrder: 2,
    isPublic: true,
    createdAt: new Date("2025-04-01"),
    updatedAt: new Date("2026-01-20"),
  },
];

const typeLabels: Record<Member["memberType"], string> = {
  executive: "役員",
  active: "現役部員",
  obog: "OB/OG",
};

export function MemberList() {
  const [members, setMembers] = useState<Member[]>(mockMembers);
  const [typeFilter, setTypeFilter] = useState<Member["memberType"] | "all">(
    "all",
  );
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);

  useEffect(() => {
    getDocuments<Member>("members").then((docs) => {
      if (docs.length > 0) setMembers(docs as Member[]);
    });
  }, []);

  const filtered = useMemo(() => {
    return members
      .filter((m) => typeFilter === "all" || m.memberType === typeFilter)
      .filter(
        (m) =>
          !search ||
          m.name.toLowerCase().includes(search.toLowerCase()) ||
          m.role.toLowerCase().includes(search.toLowerCase()),
      )
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [members, typeFilter, search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteDocument("members", deleteTarget.id);
    setMembers((prev) => prev.filter((m) => m.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          {(["all", "executive", "active", "obog"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                typeFilter === t
                  ? "bg-ink/5 text-ink"
                  : "text-ink-light hover:text-ink"
              }`}
              type="button"
            >
              {t === "all" ? "すべて" : typeLabels[t]}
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
            aria-label="メンバーを検索"
          />
          <Link
            to="/admin/members/new"
            className="rounded-lg bg-ink px-4 py-1.5 text-sm font-medium text-paper transition-colors hover:bg-ink-light"
          >
            新規追加
          </Link>
        </div>
      </div>

      {/* Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 ? (
          <p className="col-span-full py-12 text-center text-sm text-ink-light">
            メンバーが見つかりません
          </p>
        ) : (
          filtered.map((member) => (
            <div
              key={member.id}
              className="flex items-start gap-3 rounded-xl border border-ink/5 bg-white p-4 transition-colors hover:border-ink/10"
            >
              {member.photoUrl ? (
                <img
                  src={member.photoUrl}
                  alt={member.name}
                  className="h-12 w-12 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ink/5 text-sm font-bold text-ink-light">
                  {member.name.charAt(0)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      to={`/admin/members/${member.id}/edit`}
                      className="text-sm font-medium text-ink hover:underline"
                    >
                      {member.name}
                    </Link>
                    <p className="text-xs text-ink-light">{member.role}</p>
                  </div>
                  <span
                    className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      member.isPublic
                        ? "bg-sage/15 text-sage-text"
                        : "bg-ink/5 text-ink-light"
                    }`}
                  >
                    {member.isPublic ? "公開" : "非公開"}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="rounded bg-ink/[0.04] px-1.5 py-0.5 text-[10px] text-ink-light">
                    {typeLabels[member.memberType]}
                  </span>
                  <button
                    onClick={() => setDeleteTarget(member)}
                    className="text-[10px] text-ink-light/40 hover:text-accent"
                    aria-label={`${member.name}を削除`}
                    type="button"
                  >
                    削除
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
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
            <h3 className="mb-2 text-sm font-bold text-ink">メンバーを削除</h3>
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
