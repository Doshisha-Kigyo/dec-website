import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

interface AdminSidebarProps {
  userRole: "admin" | "editor";
  userName: string;
}

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  {
    to: "/admin",
    label: "ダッシュボード",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 10L10 3l7 7" />
        <path d="M5 8v8a1 1 0 001 1h3v-5h2v5h3a1 1 0 001-1V8" />
      </svg>
    ),
  },
  {
    to: "/admin/articles",
    label: "ブログ記事",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 4h12a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V5a1 1 0 011-1z" />
        <path d="M6 8h8M6 11h8M6 14h4" />
      </svg>
    ),
  },
  {
    to: "/admin/events",
    label: "イベント",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="14" height="13" rx="1" />
        <path d="M3 8h14M7 2v4M13 2v4" />
      </svg>
    ),
  },
  {
    to: "/admin/members",
    label: "メンバー",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="8" cy="7" r="3" />
        <path d="M3 17a5 5 0 0110 0" />
        <circle cx="14" cy="7" r="2" />
        <path d="M14 11a4 4 0 013 4" />
      </svg>
    ),
  },
  {
    to: "/admin/sponsors",
    label: "協賛企業",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 7h14v9a1 1 0 01-1 1H4a1 1 0 01-1-1V7z" />
        <path d="M3 7l2-4h10l2 4" />
        <path d="M10 7v10" />
      </svg>
    ),
  },
  {
    to: "/admin/users",
    label: "ユーザー管理",
    adminOnly: true,
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 2l1.5 3.5L15 7l-2.5 2.5L13 14l-3-1.5L7 14l.5-4.5L5 7l3.5-1.5z" />
      </svg>
    ),
  },
];

export function AdminSidebar({ userRole, userName }: AdminSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    // TODO: Call signOut from firebase-client
    console.log("[Admin] Logout");
    navigate("/admin/login");
  };

  const filteredItems = navItems.filter(
    (item) => !item.adminOnly || userRole === "admin",
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="fixed top-3 left-3 z-50 rounded-lg bg-ink p-2 text-paper shadow-md lg:hidden"
        aria-label={collapsed ? "メニューを開く" : "メニューを閉じる"}
        type="button"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          {collapsed ? (
            <>
              <path d="M4 6h12" />
              <path d="M4 10h12" />
              <path d="M4 14h12" />
            </>
          ) : (
            <>
              <path d="M5 5l10 10" />
              <path d="M15 5L5 15" />
            </>
          )}
        </svg>
      </button>

      {/* Overlay */}
      {!collapsed && (
        <div
          className="fixed inset-0 z-30 bg-ink/20 lg:hidden"
          onClick={() => setCollapsed(true)}
          role="presentation"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar fixed top-0 left-0 z-40 flex h-screen w-64 flex-col border-r border-ink/5 bg-paper transition-transform lg:translate-x-0 ${
          collapsed ? "-translate-x-full" : "translate-x-0"
        }`}
        aria-label="管理メニュー"
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b border-ink/5 px-5">
          <a
            href="/"
            className="font-serif text-lg font-bold tracking-tight text-ink no-underline"
          >
            DEC
          </a>
          <span className="rounded bg-ink/5 px-1.5 py-0.5 text-[10px] font-medium text-ink-light">
            CMS
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="メイン">
          <ul className="space-y-0.5">
            {filteredItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/admin"}
                  onClick={() => setCollapsed(true)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-ink/5 text-ink"
                        : "text-ink-light hover:bg-ink/[0.03] hover:text-ink"
                    }`
                  }
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-ink/5 p-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-ink-light transition-colors hover:bg-ink/[0.03] hover:text-ink"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 7.5V11a1 1 0 01-1 1H3a1 1 0 01-1-1V4a1 1 0 011-1h3.5" />
              <path d="M8 2h4v4" />
              <path d="M5.5 8.5L12 2" />
            </svg>
            サイトを見る
          </a>
          <div className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink/5 text-xs font-bold text-ink">
              {userName.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-xs font-medium text-ink">
                {userName}
              </p>
              <p className="text-[10px] text-ink-light">
                {userRole === "admin" ? "管理者" : "編集者"}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded p-1.5 text-ink-light transition-colors hover:bg-ink/5 hover:text-ink"
              aria-label="ログアウト"
              type="button"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 14H3a1 1 0 01-1-1V3a1 1 0 011-1h3" />
                <path d="M10 11l3-3-3-3" />
                <path d="M13 8H6" />
              </svg>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
