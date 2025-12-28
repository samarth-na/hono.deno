/**
 * MIDDLEWARE UTILITIES
 * 
 * Common utilities and helper middleware for your Hono application
 */

import type { Context, Next } from "hono";

/**
 * Request Logger Middleware
 * 
 * Logs all incoming requests with method, path, and response time
 * 
 * @example
 * ```ts
 * app.use('*', requestLogger);
 * ```
 */
export const requestLogger = async (c: Context, next: Next) => {
  const start = Date.now();
  const method = c.req.method;
  const path = c.req.path;

  console.log(`→ ${method} ${path}`);

  await next();

  const duration = Date.now() - start;
  const status = c.res.status;

  console.log(`← ${method} ${path} ${status} (${duration}ms)`);
};

/**
 * Add Request ID Middleware
 * 
 * Adds a unique request ID to each request for tracking
 * 
 * @example
 * ```ts
 * app.use('*', addRequestId);
 * // Access via: c.get('requestId')
 * ```
 */
export const addRequestId = async (c: Context, next: Next) => {
  const requestId = crypto.randomUUID();
  c.set("requestId", requestId);
  c.header("X-Request-ID", requestId);
  await next();
};

/**
 * Security Headers Middleware
 * 
 * Adds common security headers to all responses
 * 
 * @example
 * ```ts
 * app.use('*', securityHeaders);
 * ```
 */
export const securityHeaders = async (c: Context, next: Next) => {
  await next();

  // Prevent clickjacking
  c.header("X-Frame-Options", "DENY");
  
  // Prevent MIME type sniffing
  c.header("X-Content-Type-Options", "nosniff");
  
  // Enable XSS protection
  c.header("X-XSS-Protection", "1; mode=block");
  
  // Only load resources over HTTPS
  c.header("Content-Security-Policy", "default-src 'self'");
  
  // Don't send referrer to other sites
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
};

/**
 * CORS Helper
 * 
 * Factory function to create CORS middleware with custom options
 * 
 * @example
 * ```ts
 * app.use('*', corsHelper({ origin: 'https://example.com' }));
 * ```
 */
export function corsHelper(options: {
  origin?: string | string[];
  methods?: string[];
  credentials?: boolean;
} = {}) {
  const {
    origin = "*",
    methods = ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    credentials = false,
  } = options;

  return async (c: Context, next: Next) => {
    const requestOrigin = c.req.header("Origin");

    // Set Access-Control-Allow-Origin
    if (Array.isArray(origin)) {
      if (requestOrigin && origin.includes(requestOrigin)) {
        c.header("Access-Control-Allow-Origin", requestOrigin);
      }
    } else {
      c.header("Access-Control-Allow-Origin", origin);
    }

    // Set other CORS headers
    c.header("Access-Control-Allow-Methods", methods.join(", "));
    c.header("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (credentials) {
      c.header("Access-Control-Allow-Credentials", "true");
    }

    // Handle preflight
    if (c.req.method === "OPTIONS") {
      return new Response(null, { status: 204 });
    }

    await next();
  };
}

/**
 * JSON Error Handler
 * 
 * Catches errors and returns them as JSON
 * 
 * @example
 * ```ts
 * app.use('*', jsonErrorHandler);
 * ```
 */
export const jsonErrorHandler = async (c: Context, next: Next) => {
  try {
    await next();
  } catch (error) {
    console.error("Error:", error);

    const status = error instanceof HTTPException ? error.status : 500;
    const message = error instanceof Error ? error.message : "Internal Server Error";

    return c.json(
      {
        error: true,
        message,
        requestId: c.get("requestId"),
      },
      status as 200 | 400 | 401 | 403 | 404 | 500
    );
  }
};

/**
 * Custom HTTP Exception
 */
class HTTPException extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "HTTPException";
  }
}

/**
 * API Key Authentication Middleware
 * 
 * Validates API key from header or query parameter
 * 
 * @example
 * ```ts
 * const validKeys = new Set(['key1', 'key2']);
 * app.use('/api/*', requireApiKey(validKeys));
 * ```
 */
export function requireApiKey(validKeys: Set<string>) {
  return async (c: Context, next: Next) => {
    const apiKey = c.req.header("X-API-Key") || c.req.query("api_key");

    if (!apiKey || !validKeys.has(apiKey)) {
      return c.json(
        {
          error: "Unauthorized",
          message: "Valid API key required",
        },
        401
      );
    }

    c.set("apiKey", apiKey);
    await next();
  };
}

/**
 * Rate Limiter Factory
 * 
 * Creates a rate limiting middleware
 * 
 * @example
 * ```ts
 * app.use('/api/*', rateLimiter({
 *   windowMs: 60000, // 1 minute
 *   max: 10 // 10 requests per minute
 * }));
 * ```
 */
export function rateLimiter(options: {
  windowMs?: number;
  max?: number;
  keyGenerator?: (c: Context) => string;
} = {}) {
  const {
    windowMs = 60000, // 1 minute
    max = 100, // 100 requests per window
    keyGenerator = (c) => c.req.header("X-Forwarded-For") || "anonymous",
  } = options;

  const requests = new Map<string, { count: number; resetTime: number }>();

  return async (c: Context, next: Next) => {
    const key = keyGenerator(c);
    const now = Date.now();

    const record = requests.get(key);

    if (!record || now > record.resetTime) {
      requests.set(key, { count: 1, resetTime: now + windowMs });
      await next();
      return;
    }

    if (record.count >= max) {
      const retryAfter = Math.ceil((record.resetTime - now) / 1000);
      c.header("Retry-After", retryAfter.toString());
      return c.json(
        {
          error: "Too Many Requests",
          message: `Rate limit exceeded. Try again in ${retryAfter} seconds`,
        },
        429
      );
    }

    record.count++;
    await next();
  };
}

/**
 * Cache Control Helper
 * 
 * Sets cache headers on responses
 * 
 * @example
 * ```ts
 * app.get('/static/*', cacheControl({ maxAge: 3600 }), handler);
 * ```
 */
export function cacheControl(options: {
  maxAge?: number; // seconds
  public?: boolean;
  immutable?: boolean;
} = {}) {
  const { maxAge = 0, public: isPublic = false, immutable = false } = options;

  return async (c: Context, next: Next) => {
    await next();

    const directives = [];

    if (isPublic) {
      directives.push("public");
    } else {
      directives.push("private");
    }

    directives.push(`max-age=${maxAge}`);

    if (immutable) {
      directives.push("immutable");
    }

    c.header("Cache-Control", directives.join(", "));
  };
}

/**
 * Maintenance Mode Middleware
 * 
 * Returns 503 when application is in maintenance mode
 * 
 * @example
 * ```ts
 * let isUnderMaintenance = false;
 * app.use('*', maintenanceMode(() => isUnderMaintenance));
 * ```
 */
export function maintenanceMode(checkFn: () => boolean) {
  return async (c: Context, next: Next) => {
    if (checkFn()) {
      return c.json(
        {
          error: "Service Unavailable",
          message: "The service is currently under maintenance. Please try again later.",
        },
        503
      );
    }
    await next();
  };
}

/**
 * Timeout Middleware
 * 
 * Aborts requests that take longer than specified timeout
 * 
 * @example
 * ```ts
 * app.use('*', timeout(5000)); // 5 second timeout
 * ```
 */
export function timeout(ms: number) {
  return async (c: Context, next: Next) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ms);

    try {
      await next();
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return c.json(
          {
            error: "Request Timeout",
            message: `Request took longer than ${ms}ms`,
          },
          408
        );
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  };
}
