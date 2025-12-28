/**
 * ADVANCED HONO FEATURES
 * 
 * Advanced patterns and techniques for building production APIs
 */

import { Hono } from "hono";

export const advancedRoutes = new Hono();

/**
 * 1. ROUTE GROUPING
 * 
 * Organize routes into logical groups
 */
const apiV1 = new Hono();
apiV1.get("/users", (c) => c.json({ version: "v1", resource: "users" }));
apiV1.get("/posts", (c) => c.json({ version: "v1", resource: "posts" }));

const apiV2 = new Hono();
apiV2.get("/users", (c) => c.json({ version: "v2", resource: "users" }));
apiV2.get("/posts", (c) => c.json({ version: "v2", resource: "posts" }));

advancedRoutes.route("/v1", apiV1);
advancedRoutes.route("/v2", apiV2);

/**
 * 2. MIDDLEWARE CHAINING
 */
interface HonoCtx {
  req: { method: string; path: string };
  json: (data: Record<string, unknown>) => Response;
}

const logger = async (c: HonoCtx, next: () => Promise<void>) => {
  console.log(`→ ${c.req.method} ${c.req.path}`);
  await next();
  console.log(`← ${c.req.method} ${c.req.path}`);
};

const timer = async (_c: HonoCtx, next: () => Promise<void>) => {
  const start = Date.now();
  await next();
  const end = Date.now();
  console.log(`⏱️  ${end - start}ms`);
};

advancedRoutes.get("/chained", logger, timer, (_c) => {
  return _c.json({ message: "Middleware chaining example" });
});

/**
 * 3. CONDITIONAL MIDDLEWARE
 */
advancedRoutes.use("/conditional/*", async (c, next) => {
  const isDevelopment = Deno.env.get("NODE_ENV") !== "production";

  if (isDevelopment) {
    console.log("🔧 Development mode - extra logging");
  }

  await next();
});

advancedRoutes.get("/conditional/test", (c) => {
  return c.json({
    message: "Conditional middleware",
    note: "Different behavior based on environment",
  });
});

/**
 * 4. REGEX ROUTES
 * 
 * Use regular expressions for flexible routing
 */
advancedRoutes.get("/users/:id{[0-9]+}", (c) => {
  const id = c.req.param("id");
  return c.json({
    message: "Regex route - only numeric IDs",
    userId: id,
    note: "Try /advanced/users/123 (works) vs /advanced/users/abc (404)",
  });
});

/**
 * 5. BASEPATH
 */
const adminApp = new Hono().basePath("/admin");
adminApp.get("/dashboard", (c) => c.json({ area: "admin dashboard" }));
adminApp.get("/users", (c) => c.json({ area: "admin users" }));

advancedRoutes.route("/", adminApp);

/**
 * 6. RESPONSE CACHING
 */
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 10000; // 10 seconds

advancedRoutes.get("/cached-data", (c) => {
  const now = Date.now();
  const cached = cache.get("data");

  if (cached && now - cached.timestamp < CACHE_DURATION) {
    return c.json({
      ...cached.data,
      fromCache: true,
      age: `${Math.floor((now - cached.timestamp) / 1000)}s`,
    });
  }

  // Generate fresh data
  const freshData = {
    data: { timestamp: new Date().toISOString(), random: Math.random() },
    fromCache: false,
  };

  cache.set("data", { data: freshData, timestamp: now });

  return c.json(freshData);
});

/**
 * 7. REQUEST BATCHING
 */
advancedRoutes.post("/batch", async (c) => {
  const body = await c.req.json();
  const requests = (body as { requests?: unknown }).requests;

  if (!Array.isArray(requests)) {
    return c.json({ error: "requests must be an array" }, 400);
  }

  const results = requests.map((req: Record<string, unknown>) => {
    // Simulate processing each request
    return {
      id: req.id,
      result: `Processed ${req.operation}`,
      status: "success",
    };
  });

  return c.json({
    message: "Batch request processed",
    results: results,
  });
});

/**
 * 8. PAGINATION HELPER
 */
const createPaginationResponse = (
  data: Record<string, unknown>[],
  page: number,
  limit: number
) => {
  const start = (page - 1) * limit;
  const end = start + limit;
  const paginatedData = data.slice(start, end);

  return {
    data: paginatedData,
    pagination: {
      page: page,
      limit: limit,
      total: data.length,
      totalPages: Math.ceil(data.length / limit),
      hasNext: end < data.length,
      hasPrev: page > 1,
    },
  };
};

advancedRoutes.get("/paginated", (c) => {
  // Simulate a large dataset
  const allData = Array.from({ length: 100 }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
  }));

  const page = parseInt(c.req.query("page") || "1");
  const limit = parseInt(c.req.query("limit") || "10");

  const response = createPaginationResponse(allData, page, limit);

  return c.json(response);
});

/**
 * 9. WEBHOOK HANDLER
 */
advancedRoutes.post("/webhook", async (c) => {
  const signature = c.req.header("X-Signature");

  // In production, verify the signature
  if (!signature) {
    return c.json({ error: "Missing signature" }, 401);
  }

  const payload = await c.req.json();

  // Process webhook
  console.log("Webhook received:", payload);

  return c.json({ message: "Webhook processed" }, 200);
});

/**
 * 10. HEALTH CHECK ENDPOINT
 */
advancedRoutes.get("/health", (c) => {
  return c.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: performance.now(),
    version: "1.0.0",
  });
});

/**
 * 11. RATE LIMITING INFO
 */
const rateLimitInfo = new Map<string, { count: number; reset: number }>();

advancedRoutes.get("/rate-limit-info", (c) => {
  const clientId = c.req.header("X-Client-Id") || "anonymous";
  const info = rateLimitInfo.get(clientId);

  return c.json({
    clientId: clientId,
    requestCount: info?.count || 0,
    resetTime: info?.reset ? new Date(info.reset).toISOString() : "N/A",
  });
});

/**
 * 12. GRACEFUL SHUTDOWN HANDLER
 */
advancedRoutes.get("/shutdown-info", (c) => {
  return c.json({
    message: "Graceful shutdown information",
    note: "In production, handle SIGTERM and SIGINT signals",
    example: {
      "On shutdown": [
        "Stop accepting new requests",
        "Wait for existing requests to complete",
        "Close database connections",
        "Exit process",
      ],
    },
  });
});

/**
 * OVERVIEW
 */
advancedRoutes.get("/", (c) => {
  return c.json({
    module: "Advanced Features",
    description: "Production-ready patterns and techniques",
    routes: {
      "GET /v1/users": "API versioning (v1)",
      "GET /v2/users": "API versioning (v2)",
      "GET /chained": "Middleware chaining",
      "GET /conditional/test": "Conditional middleware",
      "GET /users/:id{[0-9]+}": "Regex routes (numeric IDs only)",
      "GET /admin/dashboard": "Basepath example",
      "GET /cached-data": "Response caching (10s TTL)",
      "POST /batch": "Batch request processing",
      "GET /paginated": "Pagination helper",
      "POST /webhook": "Webhook handler",
      "GET /health": "Health check endpoint",
      "GET /rate-limit-info": "Rate limit information",
      "GET /shutdown-info": "Graceful shutdown info",
    },
    productionTips: [
      "Use environment variables for configuration",
      "Implement proper error logging",
      "Add request ID tracking",
      "Use database connection pooling",
      "Implement circuit breakers for external services",
      "Add comprehensive monitoring and metrics",
      "Use graceful shutdown handling",
      "Implement rate limiting",
      "Add request/response validation",
      "Use CDN for static assets",
    ],
  });
});
