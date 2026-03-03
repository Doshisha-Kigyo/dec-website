export const prerender = false;

import type { APIRoute } from "astro";
import { verifyOrigin } from "../../../../lib/security";
import { verifySession, setUserRole } from "../../../../lib/auth";
import type { UserRole } from "../../../../types/index";

const VALID_ROLES: UserRole[] = ["admin", "editor"];

export const POST: APIRoute = async ({ request }) => {
  // CSRF: Verify Origin header
  if (!verifyOrigin(request)) {
    return new Response(JSON.stringify({ error: "不正なリクエストです" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Verify session and require admin role
  const cookieHeader = request.headers.get("cookie");
  const sessionCookieValue = cookieHeader
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith("__session="))
    ?.split("=")
    .slice(1)
    .join("=");

  if (!sessionCookieValue) {
    return new Response(JSON.stringify({ error: "認証が必要です" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const currentUser = await verifySession(sessionCookieValue);
  if (!currentUser || currentUser.role !== "admin") {
    return new Response(JSON.stringify({ error: "管理者権限が必要です" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  let body: { uid?: string; role?: string };
  try {
    body = (await request.json()) as { uid?: string; role?: string };
  } catch {
    return new Response(
      JSON.stringify({ error: "リクエストの形式が不正です" }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const { uid, role } = body;
  if (!uid || typeof uid !== "string") {
    return new Response(JSON.stringify({ error: "ユーザーIDが必要です" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!role || !VALID_ROLES.includes(role as UserRole)) {
    return new Response(JSON.stringify({ error: "無効なロールです" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    await setUserRole(uid, role as UserRole);
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error(
      "[Role API] Failed to update role:",
      err instanceof Error ? err.message : "unknown error",
    );
    return new Response(
      JSON.stringify({ error: "ロールの更新に失敗しました" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
};
