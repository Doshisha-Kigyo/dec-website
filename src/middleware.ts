import { defineMiddleware } from "astro:middleware";
import { verifySession } from "./lib/auth";

const PUBLIC_ADMIN_PATHS = new Set(["/admin/login"]);

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  // Only guard /admin routes
  if (!pathname.startsWith("/admin")) {
    return next();
  }

  // Allow public admin pages (login)
  if (PUBLIC_ADMIN_PATHS.has(pathname)) {
    return next();
  }

  // CSRF: verify Origin header on mutating requests
  if (["POST", "PUT", "DELETE"].includes(context.request.method)) {
    const origin = context.request.headers.get("origin");
    const expected = context.url.origin;
    if (!origin || origin !== expected) {
      return new Response("Forbidden: CSRF check failed", { status: 403 });
    }
  }

  // Session verification
  const sessionCookie = context.cookies.get("__session")?.value;
  if (!sessionCookie) {
    return context.redirect("/admin/login");
  }

  const user = await verifySession(sessionCookie).catch(() => null);
  if (!user) {
    return context.redirect("/admin/login");
  }

  // Role-based guard: /admin/users requires admin role
  if (pathname.startsWith("/admin/users") && user.role !== "admin") {
    return new Response("Forbidden: admin role required", { status: 403 });
  }

  // Set user in locals for downstream pages
  context.locals.user = {
    uid: user.uid,
    email: user.email,
    role: user.role,
  };

  return next();
});
