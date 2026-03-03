import { useState, useEffect, useCallback } from "react";
import type { User } from "../../../types";
import { getDocuments } from "../../../lib/firebase-client";

// TODO: Replace with Firestore data
const mockUsers: User[] = [
  {
    uid: "user1",
    email: "admin@example.com",
    displayName: "管理者ユーザー",
    role: "admin",
    lastLoginAt: new Date(Date.now() - 3600000),
    createdAt: new Date("2025-04-01"),
  },
  {
    uid: "user2",
    email: "editor@example.com",
    displayName: "編集者ユーザー",
    role: "editor",
    lastLoginAt: new Date(Date.now() - 86400000),
    createdAt: new Date("2025-06-15"),
  },
];

export function UserList() {
  const [users, setUsers] = useState<User[]>(mockUsers);

  useEffect(() => {
    getDocuments<User>("users").then((docs) => {
      if (docs.length > 0) setUsers(docs as User[]);
    });
  }, []);

  const handleRoleChange = useCallback(
    async (uid: string, newRole: User["role"]) => {
      const response = await fetch("/api/admin/users/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, role: newRole }),
      });

      if (!response.ok) {
        const result = (await response.json()) as { error?: string };
        throw new Error(result.error ?? "ロール変更に失敗しました");
      }

      setUsers((prev) =>
        prev.map((u) => (u.uid === uid ? { ...u, role: newRole } : u)),
      );
    },
    [],
  );

  const formatDate = (date?: Date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div>
      <p className="mb-6 text-xs text-ink-light">
        ユーザーの追加・削除は Firebase コンソールから行ってください。
      </p>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-ink/5 bg-white">
        <table className="w-full" aria-label="ユーザー一覧">
          <thead>
            <tr className="border-b border-ink/5">
              <th className="px-5 py-3 text-left text-xs font-medium text-ink-light">
                表示名
              </th>
              <th className="hidden px-5 py-3 text-left text-xs font-medium text-ink-light sm:table-cell">
                メールアドレス
              </th>
              <th className="px-5 py-3 text-left text-xs font-medium text-ink-light">
                権限
              </th>
              <th className="hidden px-5 py-3 text-left text-xs font-medium text-ink-light md:table-cell">
                最終ログイン
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-5 py-12 text-center text-sm text-ink-light"
                >
                  ユーザーが見つかりません
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr
                  key={user.uid}
                  className="transition-colors hover:bg-ink/[0.02]"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink/5 text-xs font-bold text-ink-light">
                        {user.displayName.charAt(0)}
                      </div>
                      <span className="text-sm font-medium text-ink">
                        {user.displayName}
                      </span>
                    </div>
                  </td>
                  <td className="hidden px-5 py-3.5 text-sm text-ink-light sm:table-cell">
                    {user.email}
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      value={user.role}
                      onChange={(e) =>
                        handleRoleChange(
                          user.uid,
                          e.target.value as User["role"],
                        )
                      }
                      className="rounded-lg border border-ink/10 bg-white px-2 py-1 text-xs text-ink focus:border-ink/20 focus:outline-none"
                      aria-label={`${user.displayName}の権限`}
                    >
                      <option value="admin">管理者</option>
                      <option value="editor">編集者</option>
                    </select>
                  </td>
                  <td className="hidden px-5 py-3.5 text-sm text-ink-light md:table-cell">
                    {formatDate(user.lastLoginAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
