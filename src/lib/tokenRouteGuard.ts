import type { NextApiRequest, NextApiResponse } from "next";

/**
 * Guard for routes that mint short-lived provider tokens (or proxy a
 * provider call) with a server-side secret.
 *
 * - Optional devOnly: 404 in production (for lab-only routes).
 * - Method check (405 otherwise).
 * - In production, the request's Origin (or, when the browser omits
 *   Origin on a same-origin GET, the Referer's origin) must be on the
 *   allowlist. The allowlist is TOKEN_ROUTE_ALLOWED_ORIGINS (comma
 *   separated, e.g. "https://example.com,https://www.example.com"),
 *   plus the Vercel-provided VERCEL_PROJECT_PRODUCTION_URL (and its
 *   www/apex counterpart), VERCEL_URL and VERCEL_BRANCH_URL hosts when
 *   present. Exact match, case-insensitive. No allowlist entry → every
 *   request is rejected (fail closed).
 * - Simple in-memory fixed-window rate limit per client IP and bucket
 *   (client IP from platform headers, never X-Forwarded-For; see clientIp).
 *   It is per server instance (a serverless platform may run several),
 *   so it caps abuse rather than enforcing an exact global quota.
 * - Cache-Control: no-store on every response, including errors.
 *
 * Returns true when the handler may continue; when it returns false it
 * has already sent the error response.
 */

export interface TokenRouteGuardOptions {
  /** Rate-limit bucket name, usually the route name. */
  bucket: string;
  /** Allowed HTTP method. Default GET. */
  method?: "GET" | "POST";
  /** Requests allowed per window per IP. Default 10. */
  limit?: number;
  /** Window length in ms. Default 60 000. */
  windowMs?: number;
  /**
   * Development-only route: respond 404 whenever NODE_ENV is
   * "production", before any other check. Default false.
   */
  devOnly?: boolean;
  /**
   * Also accept a page on the very host that answers, so that the route
   * works without any allowlist (for the demo routes, see demoLimits).
   */
  ownHost?: boolean;
  /** Answer when the limit is reached. Default { error: "Too many requests" }. */
  tooMany?: Record<string, unknown>;
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

/** Test hook: clear the in-memory rate-limit state. */
export function resetTokenRouteRateLimits(): void {
  rateBuckets.clear();
}

export function setNoStore(res: NextApiResponse): void {
  res.setHeader("Surrogate-Control", "no-store");
  res.setHeader(
    "Cache-Control",
    "s-maxage=0, no-store, no-cache, must-revalidate, proxy-revalidate",
  );
  res.setHeader("Expires", "0");
}

function firstHeader(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

/**
 * Client IP for rate limiting. X-Forwarded-For is NOT used: its
 * left-most entry is whatever the client sent, so trusting it lets a
 * caller pick a fresh rate-limit bucket per request. Order:
 *   1. x-vercel-forwarded-for — set by the Vercel edge (first entry).
 *   2. x-real-ip — set by Vercel and common reverse proxies.
 *   3. the TCP peer address (local `next dev` / `next start`).
 */
export function clientIp(req: NextApiRequest): string {
  const vercel = firstHeader(req.headers["x-vercel-forwarded-for"]);
  if (vercel) {
    const first = vercel.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = firstHeader(req.headers["x-real-ip"]);
  if (realIp?.trim()) return realIp.trim();
  return req.socket?.remoteAddress ?? "unknown";
}

function normaliseOrigin(value: string): string {
  return value.trim().replace(/\/+$/, "").toLowerCase();
}

function vercelHost(value: string | undefined): string | null {
  const host = value?.trim().replace(/\/+$/, "").toLowerCase();
  return host ? host : null;
}

/**
 * Exact-match allowlist (lower-cased): TOKEN_ROUTE_ALLOWED_ORIGINS
 * entries, plus https://<host> for the Vercel system env vars
 * VERCEL_PROJECT_PRODUCTION_URL (with its www/apex counterpart, since
 * the apex may redirect to www or the reverse), VERCEL_URL and
 * VERCEL_BRANCH_URL.
 */
function allowedOrigins(): Set<string> {
  const out = new Set<string>();
  const raw = process.env.TOKEN_ROUTE_ALLOWED_ORIGINS ?? "";
  for (const entry of raw.split(",")) {
    const origin = normaliseOrigin(entry);
    if (origin) out.add(origin);
  }
  const production = vercelHost(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  if (production) {
    out.add(`https://${production}`);
    out.add(
      production.startsWith("www.")
        ? `https://${production.slice(4)}`
        : `https://www.${production}`,
    );
  }
  for (const value of [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]) {
    const host = vercelHost(value);
    if (host) out.add(`https://${host}`);
  }
  return out;
}

function requestOrigin(req: NextApiRequest): string | null {
  const origin = firstHeader(req.headers.origin);
  if (origin && origin !== "null") return normaliseOrigin(origin);
  const referer = firstHeader(req.headers.referer);
  if (referer) {
    try {
      return normaliseOrigin(new URL(referer).origin);
    } catch {
      return null;
    }
  }
  return null;
}

function onOwnHost(req: NextApiRequest, origin: string): boolean {
  const host = firstHeader(req.headers.host)?.toLowerCase();
  return !!host && (origin === `https://${host}` || origin === `http://${host}`);
}

export function guardTokenRoute(
  req: NextApiRequest,
  res: NextApiResponse,
  options: TokenRouteGuardOptions,
): boolean {
  setNoStore(res);

  if (options.devOnly && process.env.NODE_ENV === "production") {
    res.status(404).json({ error: "Not found" });
    return false;
  }

  const method = options.method ?? "GET";
  if (req.method !== method) {
    res.setHeader("Allow", method);
    res.status(405).json({ error: "Method not allowed" });
    return false;
  }

  if (process.env.NODE_ENV === "production") {
    const origin = requestOrigin(req);
    const own = !!origin && !!options.ownHost && onOwnHost(req, origin);
    if (!origin || !(own || allowedOrigins().has(origin))) {
      res.status(403).json({ error: "Origin not allowed" });
      return false;
    }
  }

  const limit = options.limit ?? 10;
  const windowMs = options.windowMs ?? 60_000;
  const now = Date.now();
  const key = `${options.bucket}:${clientIp(req)}`;
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
  } else {
    entry.count += 1;
    if (entry.count > limit) {
      res.setHeader("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      res.status(429).json(options.tooMany ?? { error: "Too many requests" });
      return false;
    }
  }
  // Drop expired entries now and then so the map cannot grow forever.
  if (rateBuckets.size > 5000) {
    for (const [k, v] of rateBuckets) {
      if (v.resetAt <= now) rateBuckets.delete(k);
    }
  }
  return true;
}

/**
 * Mint a short-lived Deepgram JWT via POST /v1/auth/grant.
 * Returns only { access_token, expires_in }; never the API key.
 * Throws on any upstream failure; callers return an error response.
 */
export async function mintDeepgramToken(
  apiKey: string,
  ttlSeconds = 30,
): Promise<{ access_token: string; expires_in: number }> {
  const response = await fetch("https://api.deepgram.com/v1/auth/grant", {
    method: "POST",
    headers: {
      Authorization: `Token ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ttl_seconds: ttlSeconds }),
  });
  if (!response.ok) {
    throw new Error(
      `Deepgram auth/grant returned ${response.status}` +
        (response.status === 403
          ? " (the API key needs Member permission or higher to mint tokens)"
          : ""),
    );
  }
  const data = (await response.json()) as {
    access_token?: unknown;
    expires_in?: unknown;
  };
  if (typeof data.access_token !== "string" || !data.access_token) {
    throw new Error("Deepgram auth/grant returned no access_token");
  }
  if (data.access_token === apiKey) {
    throw new Error("Deepgram auth/grant echoed the API key");
  }
  return {
    access_token: data.access_token,
    expires_in: typeof data.expires_in === "number" ? data.expires_in : ttlSeconds,
  };
}
