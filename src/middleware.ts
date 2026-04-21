/**
 * PromptLab — Next.js Middleware
 *
 * Handles cross-cutting concerns for API routes:
 * - CORS headers
 * - Simple in-memory rate limiting
 * - Request validation and logging
 */

import { NextRequest, NextResponse } from "next/server";

// ─── Configuration ──────────────────────────────────────────────────────────

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Request-ID",
  "Access-Control-Max-Age": "86400", // 24 hours
};

/** Rate limit: max requests per window per client IP */
const RATE_LIMIT_MAX_REQUESTS = 60;
/** Rate limit window in milliseconds (1 minute) */
const RATE_LIMIT_WINDOW_MS = 60_000;

/** Maximum request body size (1MB) */
const MAX_BODY_SIZE = 1_048_576;

// ─── Rate Limiter (In-Memory) ───────────────────────────────────────────────

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

/**
 * Simple in-memory sliding window rate limiter.
 * Cleans up expired entries on each check.
 */
function checkRateLimit(clientKey: string): {
  allowed: boolean;
  remaining: number;
  resetAt: number;
} {
  const now = Date.now();

  // Clean up expired entries periodically (every 100 checks)
  if (rateLimitMap.size > 1000) {
    for (const [key, entry] of rateLimitMap) {
      if (now - entry.windowStart > RATE_LIMIT_WINDOW_MS * 2) {
        rateLimitMap.delete(key);
      }
    }
  }

  const existing = rateLimitMap.get(clientKey);

  // No entry or expired window — allow
  if (!existing || now - existing.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(clientKey, { count: 1, windowStart: now });
    return {
      allowed: true,
      remaining: RATE_LIMIT_MAX_REQUESTS - 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    };
  }

  // Within window — check count
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: existing.windowStart + RATE_LIMIT_WINDOW_MS,
    };
  }

  // Increment and allow
  existing.count++;
  return {
    allowed: true,
    remaining: RATE_LIMIT_MAX_REQUESTS - existing.count,
    resetAt: existing.windowStart + RATE_LIMIT_WINDOW_MS,
  };
}

// ─── Request Validation ─────────────────────────────────────────────────────

/**
 * Validates that a request has the expected method and content type.
 */
function validateRequest(
  request: NextRequest,
  pathname: string
): { valid: boolean; error?: string; status?: number } {
  const method = request.method;

  // Handle CORS preflight
  if (method === "OPTIONS") {
    return { valid: true };
  }

  // Only validate API routes
  if (!pathname.startsWith("/api/")) {
    return { valid: true };
  }

  // POST/PUT/PATCH requests should have Content-Type header
  if (["POST", "PUT", "PATCH"].includes(method)) {
    const contentType = request.headers.get("content-type");
    if (!contentType) {
      return {
        valid: false,
        error: "Content-Type header is required for this request",
        status: 400,
      };
    }

    // Accept JSON and multipart (for file uploads)
    if (
      !contentType.includes("application/json") &&
      !contentType.includes("multipart/form-data")
    ) {
      return {
        valid: false,
        error: "Content-Type must be application/json or multipart/form-data",
        status: 415,
      };
    }
  }

  return { valid: true };
}

// ─── Request Logging ────────────────────────────────────────────────────────

function logRequest(
  method: string,
  pathname: string,
  clientIP: string,
  userAgent: string | null,
  statusCode?: number
): void {
  const timestamp = new Date().toISOString();
  const statusStr = statusCode !== undefined ? `→ ${statusCode}` : "";

  console.log(
    `[${timestamp}] ${method} ${pathname} ${statusStr} (IP: ${clientIP})`
  );

  // Don't log user agent in production for privacy
  if (process.env.NODE_ENV === "development" && userAgent) {
    console.debug(`  User-Agent: ${userAgent}`);
  }
}

// ─── Middleware Entry Point ─────────────────────────────────────────────────

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method;

  // Get client IP (from headers or fallback)
  const clientIP =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  // 1. CORS preflight handling
  if (method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: CORS_HEADERS,
    });
  }

  // 2. Request validation (API routes only)
  if (pathname.startsWith("/api/")) {
    const validation = validateRequest(request, pathname);
    if (!validation.valid) {
      logRequest(method, pathname, clientIP, request.headers.get("user-agent"), validation.status);
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_REQUEST",
            message: validation.error,
            timestamp: new Date().toISOString(),
          },
        },
        {
          status: validation.status || 400,
          headers: CORS_HEADERS,
        }
      );
    }

    // 3. Rate limiting (only for write operations)
    if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
      const rateLimit = checkRateLimit(`api:${clientIP}`);

      if (!rateLimit.allowed) {
        logRequest(method, pathname, clientIP, request.headers.get("user-agent"), 429);
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "RATE_LIMITED",
              message: "Too many requests. Please wait a moment and try again.",
              timestamp: new Date().toISOString(),
            },
          },
          {
            status: 429,
            headers: {
              ...CORS_HEADERS,
              "Retry-After": String(Math.ceil((rateLimit.resetAt - Date.now()) / 1000)),
              "X-RateLimit-Remaining": "0",
              "X-RateLimit-Reset": String(rateLimit.resetAt),
            },
          }
        );
      }

      // Add rate limit headers to successful responses
      const response = NextResponse.next();
      response.headers.set("X-RateLimit-Remaining", String(rateLimit.remaining));
      response.headers.set("X-RateLimit-Reset", String(rateLimit.resetAt));

      // 4. Log the request
      logRequest(method, pathname, clientIP, request.headers.get("user-agent"));

      return response;
    }

    // GET requests: log but no rate limiting
    logRequest(method, pathname, clientIP, request.headers.get("user-agent"));
  }

  // Non-API routes: pass through with CORS headers on API responses
  const response = NextResponse.next();
  return response;
}

// ─── Matcher Configuration ──────────────────────────────────────────────────

export const config = {
  matcher: [
    /*
     * Match all API routes
     */
    "/api/:path*",
  ],
};
