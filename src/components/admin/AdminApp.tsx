import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect, lazy, Suspense } from "react";
import { ErrorBoundary } from "./ui/ErrorBoundary";
import { AdminSidebar } from "./ui/AdminSidebar";
import { AdminHeader } from "./ui/AdminHeader";
import { StatusBar } from "./ui/StatusBar";
import { getCurrentUser } from "../../lib/firebase-client";
import type { BuildStatus } from "../../types";

/* Lazy-loaded route components for code splitting */
const Dashboard = lazy(() =>
  import("./routes/Dashboard").then((m) => ({ default: m.Dashboard })),
);
const ArticleList = lazy(() =>
  import("./routes/ArticleList").then((m) => ({ default: m.ArticleList })),
);
const ArticleEditor = lazy(() =>
  import("./routes/ArticleEditor").then((m) => ({ default: m.ArticleEditor })),
);
const EventList = lazy(() =>
  import("./routes/EventList").then((m) => ({ default: m.EventList })),
);
const EventEditor = lazy(() =>
  import("./routes/EventEditor").then((m) => ({ default: m.EventEditor })),
);
const MemberList = lazy(() =>
  import("./routes/MemberList").then((m) => ({ default: m.MemberList })),
);
const MemberEditor = lazy(() =>
  import("./routes/MemberEditor").then((m) => ({ default: m.MemberEditor })),
);
const SponsorList = lazy(() =>
  import("./routes/SponsorList").then((m) => ({ default: m.SponsorList })),
);
const SponsorEditor = lazy(() =>
  import("./routes/SponsorEditor").then((m) => ({
    default: m.SponsorEditor,
  })),
);
const UserList = lazy(() =>
  import("./routes/UserList").then((m) => ({ default: m.UserList })),
);

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-ink)]/20 border-t-[var(--color-accent)]" />
    </div>
  );
}

function AdminLayout({ children }: { children: React.ReactNode }) {
  const [userRole, setUserRole] = useState<"admin" | "editor">("editor");
  const [userName, setUserName] = useState("読み込み中...");
  const [buildStatus] = useState<BuildStatus>("idle");
  const [lastSaved] = useState<Date | undefined>(undefined);

  useEffect(() => {
    getCurrentUser().then((user) => {
      if (user) {
        setUserRole(user.role);
        setUserName(user.displayName);
      }
    });
  }, []);

  return (
    <div className="flex min-h-screen bg-paper-warm">
      <AdminSidebar userRole={userRole} userName={userName} />
      <div className="flex flex-1 flex-col lg:ml-64">
        <AdminHeader />
        <main className="flex-1 px-6 py-6 lg:px-8">
          <ErrorBoundary>
            <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
          </ErrorBoundary>
        </main>
        <StatusBar lastSaved={lastSaved} buildStatus={buildStatus} />
      </div>
    </div>
  );
}

export default function AdminApp() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AdminLayout>
          <Routes>
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/articles" element={<ArticleList />} />
            <Route path="/admin/articles/new" element={<ArticleEditor />} />
            <Route
              path="/admin/articles/:slug/edit"
              element={<ArticleEditor />}
            />
            <Route path="/admin/events" element={<EventList />} />
            <Route path="/admin/events/new" element={<EventEditor />} />
            <Route path="/admin/events/:slug/edit" element={<EventEditor />} />
            <Route path="/admin/members" element={<MemberList />} />
            <Route path="/admin/members/new" element={<MemberEditor />} />
            <Route path="/admin/members/:id/edit" element={<MemberEditor />} />
            <Route path="/admin/sponsors" element={<SponsorList />} />
            <Route path="/admin/sponsors/new" element={<SponsorEditor />} />
            <Route
              path="/admin/sponsors/:id/edit"
              element={<SponsorEditor />}
            />
            <Route path="/admin/users" element={<UserList />} />
          </Routes>
        </AdminLayout>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
