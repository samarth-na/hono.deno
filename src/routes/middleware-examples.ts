/**
 * MIDDLEWARE EXAMPLES
 * 
 * WHAT IS MIDDLEWARE?
 * Middleware are functions that run BEFORE your route handlers.
 * They can:
 * - Modify the request
 * - Modify the response
 * - Stop the request from reaching the handler
 * - Add data to the context
 * 
 * Think of middleware like security checkpoints at an airport:
 * You pass through multiple checks before reaching your gate (route handler)
 */

import { Hono } from "hono";
import { cors } from "hono/cors"; // Cross-Origin Resource Sharing
import { etag } from "hono/etag"; // Caching headers
import { timing } from "hono/timing"; // Performance timing
import { compress } from "hono/compress"; // Response compression

export const middlewareRoutes = new Hono();

/**
 * 1. CUSTOM MIDDLEWARE - BASIC EXAMPLE
 * 
 * This shows how to create your own middleware
 * Middleware takes (c, next) as parameters:
 * - c: Context (same as route handlers)
 * - next: Function to call the next middleware/handler
 */
middlewareRoutes.use("/protected/*", async (c, next) => {
  console.log("🔒 Custom middleware: Before handler");

  // Do something before the handler
  const startTime = Date.now();

  // Call next() to continue to the next middleware or handler
  await next();

  // Do something after the handler
  const endTime = Date.now();
  console.log(`⏱️  Request took ${endTime - startTime}ms`);
});

middlewareRoutes.get("/protected/resource", (c) => {
  return c.json({
    message: "You accessed a protected resource!",
    note: "Check the console - you'll see the middleware logs",
  });
});

/**
 * 2. AUTHENTICATION MIDDLEWARE
 * 
 * A common use case: checking if a user is logged in
 */
middlewareRoutes.use("/admin/*", async (c, next) => {
  // In a real app, you'd check a JWT token or session
  const authHeader = c.req.header("Authorization");

  if (!authHeader || authHeader !== "Bearer secret-token") {
    // Stop the request - don't call next()
    return c.json(
      {
        error: "Unauthorized",
        message: "You need to be logged in to access this resource",
        hint: "Add header: Authorization: Bearer secret-token",
      },
      401
    );
  }

  // User is authenticated, continue
  console.log("✅ User authenticated");
  await next();
});

middlewareRoutes.get("/admin/dashboard", (c) => {
  return c.json({
    message: "Welcome to the admin dashboard!",
    note: "You got here because you passed the auth middleware",
    data: {
      users: 100,
      posts: 500,
    },
  });
});

/**
 * 3. CORS MIDDLEWARE
 * 
 * CORS (Cross-Origin Resource Sharing) allows other websites to access your API
 * Without CORS, browsers block requests from different domains
 */
middlewareRoutes.use(
  "/cors-enabled/*",
  cors({
    origin: "*", // Allow all origins (in production, specify exact domains)
    allowMethods: ["GET", "POST", "PUT", "DELETE"],
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

middlewareRoutes.get("/cors-enabled/data", (c) => {
  return c.json({
    message: "This endpoint allows cross-origin requests",
    note: "Check the response headers - you'll see CORS headers",
  });
});

/**
 * 4. TIMING MIDDLEWARE
 * 
 * Adds performance timing information to responses
 */
middlewareRoutes.use("/timed/*", timing());

middlewareRoutes.get("/timed/slow", async (c) => {
  // Simulate a slow operation
  await new Promise((resolve) => setTimeout(resolve, 100));

  return c.json({
    message: "This response includes timing information",
    note: "Check the 'Server-Timing' response header",
  });
});

/**
 * 5. ETAG MIDDLEWARE (Caching)
 * 
 * ETags help with caching - browsers can avoid re-downloading unchanged data
 */
middlewareRoutes.use("/cached/*", etag());

middlewareRoutes.get("/cached/data", (c) => {
  return c.json({
    message: "This response has an ETag header",
    note: "Make the same request again - it might be cached!",
    data: {
      timestamp: new Date().toISOString(),
    },
  });
});

/**
 * 6. COMPRESSION MIDDLEWARE
 * 
 * Compresses responses to reduce bandwidth
 */
middlewareRoutes.use("/compressed/*", compress());

middlewareRoutes.get("/compressed/large", (c) => {
  // Generate a large response
  const largeData = Array(1000)
    .fill(null)
    .map((_, i) => ({
      id: i,
      name: `Item ${i}`,
      description: "This is a description that takes up space",
    }));

  return c.json({
    message: "This large response is compressed",
    note: "Check the 'Content-Encoding' header - should be 'gzip' or 'deflate'",
    itemCount: largeData.length,
    data: largeData,
  });
});

/**
 * 7. MIDDLEWARE THAT MODIFIES HEADERS
 * 
 * Middleware can add custom headers to responses
 */
middlewareRoutes.use("/with-headers/*", async (c, next) => {
  await next();
  
  // Add custom header after the response
  c.header("X-Custom-Header", "Added by middleware");
  c.header("X-Powered-By", "Hono");
});

middlewareRoutes.get("/with-headers/data", (c) => {
  return c.json({
    message: "Custom headers were added by middleware",
    note: "Check the response headers for X-Custom-Header and X-Powered-By",
  });
});

/**
 * 8. CONDITIONAL MIDDLEWARE
 * 
 * Middleware that only runs under certain conditions
 */
middlewareRoutes.use("/conditional/*", async (c, next) => {
  const env = c.req.header("X-Environment");

  if (env === "development") {
    console.log("🔧 Development mode - extra logging enabled");
    console.log(`Request: ${c.req.method} ${c.req.path}`);
  }

  await next();
});

middlewareRoutes.get("/conditional/test", (c) => {
  return c.json({
    message: "Conditional middleware example",
    note: "Add header 'X-Environment: development' to see extra logs",
  });
});

/**
 * 9. ERROR HANDLING MIDDLEWARE
 * 
 * Middleware can catch errors from handlers
 */
middlewareRoutes.use("/error-safe/*", async (c, next) => {
  try {
    await next();
  } catch (error) {
    console.error("❌ Error caught by middleware:", error);
    return c.json(
      {
        error: "Something went wrong",
        message: error instanceof Error ? error.message : "Unknown error",
        note: "This error was caught by middleware",
      },
      500
    );
  }
});

middlewareRoutes.get("/error-safe/boom", () => {
  throw new Error("Intentional error for demonstration");
});

/**
 * 10. RATE LIMITING MIDDLEWARE (SIMPLE VERSION)
 * 
 * Limits how many requests a user can make
 */
const requestCounts = new Map<string, { count: number; resetTime: number }>();

middlewareRoutes.use("/rate-limited/*", async (c, next) => {
  // In a real app, you'd use the user's IP or token
  const clientId = c.req.header("X-Client-Id") || "anonymous";

  const now = Date.now();
  const limit = 5; // 5 requests
  const window = 60000; // per 60 seconds

  const client = requestCounts.get(clientId);

  if (!client || now > client.resetTime) {
    // First request or window expired - reset
    requestCounts.set(clientId, {
      count: 1,
      resetTime: now + window,
    });
  } else if (client.count >= limit) {
    // Rate limit exceeded
    return c.json(
      {
        error: "Rate limit exceeded",
        message: `You can only make ${limit} requests per minute`,
        retryAfter: Math.ceil((client.resetTime - now) / 1000),
      },
      429
    );
  } else {
    // Increment count
    client.count++;
  }

  await next();
});

middlewareRoutes.get("/rate-limited/api", (c) => {
  const clientId = c.req.header("X-Client-Id") || "anonymous";
  const client = requestCounts.get(clientId);

  return c.json({
    message: "Rate limited endpoint",
    requestsRemaining: client ? 5 - client.count : 5,
    note: "You can make 5 requests per minute",
  });
});

/**
 * 11. MIDDLEWARE ORDER MATTERS
 * 
 * Middleware execute in the order they're defined
 */
middlewareRoutes.use("/ordered/*", async (_c, next) => {
  console.log("1️⃣ First middleware - BEFORE");
  await next();
  console.log("1️⃣ First middleware - AFTER");
});

middlewareRoutes.use("/ordered/*", async (_c, next) => {
  console.log("2️⃣ Second middleware - BEFORE");
  await next();
  console.log("2️⃣ Second middleware - AFTER");
});

middlewareRoutes.get("/ordered/test", (_c) => {
  console.log("🎯 Route handler executing");
  return _c.json({
    message: "Check the console to see middleware execution order",
    note: "Middleware run BEFORE handler, then AFTER in reverse order",
  });
});

/**
 * MIDDLEWARE OVERVIEW
 */
middlewareRoutes.get("/", (c) => {
  return c.json({
    module: "Middleware Examples",
    description: "Learn how middleware work in Hono",
    concepts: {
      "What is middleware": "Functions that run before route handlers",
      "Use cases": [
        "Authentication",
        "Logging",
        "CORS",
        "Rate limiting",
        "Error handling",
        "Adding data to context",
      ],
    },
    routes: {
      "GET /protected/resource": "Custom middleware example",
      "GET /admin/dashboard": "Authentication middleware (needs auth header)",
      "GET /cors-enabled/data": "CORS enabled endpoint",
      "GET /timed/slow": "Performance timing",
      "GET /cached/data": "ETag caching",
      "GET /compressed/large": "Response compression",
      "GET /with-headers/data": "Middleware adding headers",
      "GET /conditional/test": "Conditional middleware",
      "GET /error-safe/boom": "Error handling middleware",
      "GET /rate-limited/api": "Rate limiting (5 req/min)",
      "GET /ordered/test": "Middleware execution order",
    },
  });
});
