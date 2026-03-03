/**
 * Security utilities for CSRF protection and request validation.
 */

/**
 * Verify that the request Origin header matches the expected site origin.
 * Rejects requests with missing or mismatched Origin headers.
 */
export function verifyOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  const expectedOrigin = new URL(
    import.meta.env.SITE ?? "https://dec-web.vercel.app",
  ).origin;

  return origin === expectedOrigin;
}
