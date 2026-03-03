import { useState, useCallback } from "react";

interface Tab {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const HomeIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" />
    <polyline points="9,21 9,14 15,14 15,21" />
  </svg>
);

const ActivityIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </svg>
);

const BlogIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
  </svg>
);

const CalendarIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const MenuIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="5" r="1" fill="currentColor" />
    <circle cx="12" cy="12" r="1" fill="currentColor" />
    <circle cx="12" cy="19" r="1" fill="currentColor" />
  </svg>
);

const CloseIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const tabs: Tab[] = [
  { href: "/", label: "ホーム", icon: <HomeIcon /> },
  { href: "/activities", label: "活動", icon: <ActivityIcon /> },
  { href: "/blog", label: "ブログ", icon: <BlogIcon /> },
  { href: "/events", label: "イベント", icon: <CalendarIcon /> },
];

const moreLinks = [
  { href: "/about", label: "About" },
  { href: "/members", label: "メンバー" },
  { href: "/join", label: "入部案内" },
  { href: "/partners", label: "協賛" },
  { href: "/contact", label: "お問い合わせ" },
];

function isActive(href: string, currentPath: string): boolean {
  if (href === "/") return currentPath === "/";
  return currentPath.startsWith(href);
}

export default function MobileNav({ currentPath }: { currentPath: string }) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleSheet = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const closeSheet = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <div className="lg:hidden">
      {/* Bottom Tab Bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--color-ink)]/5 bg-[var(--color-paper)]"
        aria-label="モバイルナビゲーション"
      >
        <div className="flex items-center justify-around px-2 pb-[env(safe-area-inset-bottom)]">
          {tabs.map((tab) => {
            const active = isActive(tab.href, currentPath);
            return (
              <a
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] py-2 px-1 text-xs transition-colors ${
                  active
                    ? "text-[var(--color-accent-text)] font-semibold"
                    : "text-[var(--color-ink-light)]"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {tab.icon}
                <span className="mt-1">{tab.label}</span>
              </a>
            );
          })}

          {/* More button */}
          <button
            type="button"
            onClick={toggleSheet}
            className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] py-2 px-1 text-xs transition-colors ${
              isOpen
                ? "text-[var(--color-accent-text)] font-semibold"
                : "text-[var(--color-ink-light)]"
            }`}
            aria-expanded={isOpen}
            aria-label="その他のメニュー"
          >
            <MenuIcon />
            <span className="mt-1">More</span>
          </button>
        </div>
      </nav>

      {/* Slide-up Sheet */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[60] bg-black/30"
            onClick={closeSheet}
            aria-hidden="true"
          />

          {/* Sheet */}
          <div
            className="fixed bottom-0 left-0 right-0 z-[70] rounded-t-2xl bg-[var(--color-paper)] pb-[env(safe-area-inset-bottom)] shadow-lg"
            role="dialog"
            aria-modal="true"
            aria-label="メニュー"
          >
            {/* Handle + Close */}
            <div className="flex items-center justify-between px-6 pt-4 pb-2">
              <div className="w-10 h-1 rounded-full bg-[var(--color-ink)]/10" />
              <button
                type="button"
                onClick={closeSheet}
                className="p-2 text-[var(--color-ink-light)] hover:text-[var(--color-ink)]"
                aria-label="メニューを閉じる"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Links */}
            <nav className="px-6 pb-6">
              <ul className="space-y-1">
                {moreLinks.map((link) => {
                  const active = isActive(link.href, currentPath);
                  return (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        className={`block px-4 py-3 rounded-lg text-base transition-colors ${
                          active
                            ? "bg-[var(--color-paper-warm)] text-[var(--color-ink)] font-semibold"
                            : "text-[var(--color-ink-light)] hover:bg-[var(--color-paper-warm)] hover:text-[var(--color-ink)]"
                        }`}
                        aria-current={active ? "page" : undefined}
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </>
      )}

      {/* Spacer to prevent content from being hidden behind the tab bar */}
      <div className="h-16" />
    </div>
  );
}
