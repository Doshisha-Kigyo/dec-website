export const prerender = false;

import type { APIRoute } from "astro";
import { verifyOrigin } from "../../lib/security";
import { verifySession } from "../../lib/auth";

let lastTrigger = 0;
const DEBOUNCE_MS = 60_000;

export const POST: APIRoute = async ({ request }) => {
  // CSRF: Verify Origin header (exact match, reject if missing)
  if (!verifyOrigin(request)) {
    return new Response(JSON.stringify({ error: "不正なリクエストです" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Verify session cookie cryptographically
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

  const user = await verifySession(sessionCookieValue);
  if (!user || (user.role !== "admin" && user.role !== "editor")) {
    return new Response(JSON.stringify({ error: "権限がありません" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Debounce
  const now = Date.now();
  if (now - lastTrigger < DEBOUNCE_MS) {
    const remainingSec = Math.ceil((DEBOUNCE_MS - (now - lastTrigger)) / 1000);
    return new Response(
      JSON.stringify({
        error: `再ビルドは${remainingSec}秒後に可能です`,
      }),
      {
        status: 429,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  const deployHookUrl = import.meta.env.VERCEL_DEPLOY_HOOK_URL;
  if (!deployHookUrl) {
    return new Response(
      JSON.stringify({ error: "デプロイフックが設定されていません" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  try {
    const hookResponse = await fetch(deployHookUrl, { method: "POST" });
    if (!hookResponse.ok) {
      throw new Error(`Deploy hook returned ${hookResponse.status}`);
    }

    lastTrigger = now;

    return new Response(
      JSON.stringify({
        success: true,
        message: "再ビルドを開始しました",
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (err) {
    console.error("[Revalidate]", err);
    return new Response(
      JSON.stringify({ error: "再ビルドの開始に失敗しました" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
};
