export const prerender = false;

import type { APIRoute } from "astro";
import { verifyIdToken, createSessionCookie } from "../../../lib/auth";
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
    const body = (await request.json()) as { idToken?: string };
    const idToken = body.idToken;

    if (!idToken || typeof idToken !== "string") {
      return new Response(JSON.stringify({ error: "IDトークンが必要です" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Verify ID token
    const decodedToken = await verifyIdToken(idToken);
    if (!decodedToken.uid) {
      return new Response(JSON.stringify({ error: "無効なトークンです" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Create session cookie (2 days)
    const expiresIn = 60 * 60 * 24 * 2 * 1000;
    const sessionCookie = await createSessionCookie(idToken, expiresIn);

    cookies.set("__session", sessionCookie, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: expiresIn / 1000,
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[Auth SignIn]", err);
    return new Response(JSON.stringify({ error: "認証に失敗しました" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
};
