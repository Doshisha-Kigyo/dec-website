import { useLocation, Link } from "react-router-dom";
import type { ReactNode } from "react";

interface AdminHeaderProps {
  actions?: ReactNode;
}

interface BreadcrumbItem {
  label: string;
  to?: string;
}

function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.replace("/admin", "").split("/").filter(Boolean);
  const crumbs: BreadcrumbItem[] = [{ label: "ダッシュボード", to: "/admin" }];

  const labelMap: Record<string, string> = {
    articles: "ブログ記事",
    events: "イベント",
    members: "メンバー",
    sponsors: "協賛企業",
    users: "ユーザー管理",
    new: "新規作成",
    edit: "編集",
  };

  let path = "/admin";
  for (const segment of segments) {
    path += `/${segment}`;
    const label = labelMap[segment] ?? decodeURIComponent(segment);
    crumbs.push({ label, to: path });
  }

  // Remove link from last item
  if (crumbs.length > 1) {
    const last = crumbs[crumbs.length - 1];
    crumbs[crumbs.length - 1] = { label: last.label };
  }

  return crumbs;
}

function getPageTitle(pathname: string): string {
  const titleMap: Record<string, string> = {
    "/admin": "ダッシュボード",
    "/admin/articles": "ブログ記事",
    "/admin/articles/new": "記事を作成",
    "/admin/events": "イベント",
    "/admin/events/new": "イベントを作成",
    "/admin/members": "メンバー",
    "/admin/members/new": "メンバーを追加",
    "/admin/sponsors": "協賛企業",
    "/admin/sponsors/new": "協賛企業を追加",
    "/admin/users": "ユーザー管理",
  };

  // Check exact match first
  if (titleMap[pathname]) return titleMap[pathname];

  // Check patterns
  if (/\/admin\/articles\/.+\/edit$/.test(pathname)) return "記事を編集";
  if (/\/admin\/events\/.+\/edit$/.test(pathname)) return "イベントを編集";
  if (/\/admin\/members\/.+\/edit$/.test(pathname)) return "メンバーを編集";
  if (/\/admin\/sponsors\/.+\/edit$/.test(pathname)) return "協賛企業を編集";

  return "管理画面";
}

export function AdminHeader({ actions }: AdminHeaderProps) {
  const { pathname } = useLocation();
  const breadcrumbs = getBreadcrumbs(pathname);
  const title = getPageTitle(pathname);

  return (
    <header className="admin-header border-b border-ink/5 bg-paper px-6 py-4 lg:px-8">
      {/* Breadcrumbs */}
      <nav aria-label="パンくずリスト" className="mb-1">
        <ol className="flex items-center gap-1 text-xs text-ink-light">
          {breadcrumbs.map((crumb, i) => (
            <li key={crumb.label} className="flex items-center gap-1">
              {i > 0 && (
                <span className="text-ink-light/40" aria-hidden="true">
                  /
                </span>
              )}
              {crumb.to ? (
                <Link
                  to={crumb.to}
                  className="transition-colors hover:text-ink"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-ink">{crumb.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* Title + Actions */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-serif text-xl font-bold text-ink">{title}</h1>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
