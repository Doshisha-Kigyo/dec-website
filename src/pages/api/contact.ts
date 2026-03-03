export const prerender = false;

import type { APIRoute } from "astro";
import { verifyOrigin } from "../../lib/security";

// In-memory rate limit store (resets on cold start - acceptable for serverless)
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }

  entry.count += 1;
  return true;
}

async function verifyTurnstile(token: string): Promise<boolean> {
  const secret = import.meta.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.error("[Turnstile] TURNSTILE_SECRET_KEY is not set");
    return false;
  }

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    },
  );

  const result = (await response.json()) as { success: boolean };
  return result.success;
}

export const POST: APIRoute = async ({ request }) => {
  // CSRF: Verify Origin header (exact match, reject if missing)
  if (!verifyOrigin(request)) {
    return new Response(JSON.stringify({ error: "不正なリクエストです" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Rate limit by IP (x-real-ip is Vercel's trusted header)
  const clientIp =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";

  if (!checkRateLimit(clientIp)) {
    return new Response(
      JSON.stringify({
        error:
          "送信回数の上限に達しました。しばらく時間をおいてからお試しください。",
      }),
      {
        status: 429,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return new Response(
      JSON.stringify({ error: "リクエストの形式が不正です" }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  // Honeypot check
  if (body._honey) {
    // Silently reject bot submissions
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Validate Turnstile token (required)
  const turnstileToken = body["cf-turnstile-response"];
  if (typeof turnstileToken !== "string" || !turnstileToken) {
    return new Response(JSON.stringify({ error: "CAPTCHA認証が必要です" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const valid = await verifyTurnstile(turnstileToken);
  if (!valid) {
    return new Response(
      JSON.stringify({ error: "認証に失敗しました。再度お試しください。" }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  // Validate required fields
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  const validationErrors: string[] = [];
  if (!name) validationErrors.push("お名前は必須です");
  if (!email) {
    validationErrors.push("メールアドレスは必須です");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    validationErrors.push("メールアドレスの形式が不正です");
  }
  if (!subject) validationErrors.push("お問い合わせ種別は必須です");
  if (!message) {
    validationErrors.push("お問い合わせ内容は必須です");
  } else if (message.length < 10) {
    validationErrors.push("お問い合わせ内容は10文字以上で入力してください");
  }

  if (validationErrors.length > 0) {
    return new Response(
      JSON.stringify({ error: validationErrors.join("、") }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  // TODO: Connect to email service (SendGrid, Resend, etc.)
  console.log("[Contact Form] submitted");

  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
