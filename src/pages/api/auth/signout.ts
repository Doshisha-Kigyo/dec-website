export const prerender = false;

import type { APIRoute } from "astro";
import { verifySession, revokeRefreshTokens } from "../../../lib/auth";

export const POST: APIRoute = async ({ cookies }) => {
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
