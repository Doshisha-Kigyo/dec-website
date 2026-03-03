export const prerender = false;

import type { APIRoute } from "astro";
import { verifySession, revokeRefreshTokens } from "../../../lib/auth";
import { verifyOrigin } from "../../../lib/security";

export const POST: APIRoute = async ({ request, cookies }) => {
  // CSRF: Verify Origin header
  if (!verifyOrigin(request)) {
    return new Response(JSON.stringify({ error: "不正なリクエストです" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const sessionCookie = cookies.get("__session")?.value;

    if (sessionCookie) {
      try {
        const user = await verifySession(sessionCookie);
        if (user) {
          await revokeRefreshTokens(user.uid);
        }
      } catch {
        // Session may already be expired/invalid - continue with cookie deletion
      }
    }

    cookies.delete("__session", { path: "/" });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[Auth SignOut]", err);
    return new Response(
      JSON.stringify({ error: "サインアウトに失敗しました" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
};
