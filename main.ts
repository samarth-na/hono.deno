/**
 * HONO COMPREHENSIVE BOILERPLATE - MAIN ENTRY POINT
 * 
 * This is the main entry point for the Hono application, running on Bun.
 * Hono is a lightweight, ultrafast web framework for building APIs.
 * 
 * MENTAL MODEL:
 * Think of Hono as a pipeline where:
 * 1. Requests come in
 * 2. Pass through middleware (like security checkpoints)
 * 3. Hit a route handler (the destination)
 * 4. Return a response
 */

import { Hono } from "hono";
import { logger } from "hono/logger"; // Logs requests to console
import { prettyJSON } from "hono/pretty-json"; // Pretty prints JSON responses
import { secureHeaders } from "hono/secure-headers"; // Adds security headers

// Import all route modules
import { basicRoutes } from "./src/routes/basic.ts";
import { middlewareRoutes } from "./src/routes/middleware-examples.ts";
import { middlewareUsageRoutes } from "./src/routes/middleware-usage.ts";
import { requestResponseRoutes } from "./src/routes/request-response.ts";
import { validationRoutes } from "./src/routes/validation.ts";
import { errorRoutes } from "./src/routes/error-handling.ts";
import { authRoutes } from "./src/routes/auth.ts";
import { fileRoutes } from "./src/routes/file-handling.ts";
import { contextRoutes } from "./src/routes/context-examples.ts";
import { advancedRoutes } from "./src/routes/advanced.ts";

/**
 * STEP 1: CREATE THE HONO APPLICATION
 * 
 * The Hono constructor creates a new application instance.
 * This is the foundation of your API.
 */
export const app = new Hono();

/**
 * STEP 2: GLOBAL MIDDLEWARE
 * 
 * Middleware are functions that run BEFORE your route handlers.
 * They execute in the order you define them (top to bottom).
 * 
 * Think of middleware as layers of an onion - requests pass through
 * each layer before reaching the core (your route handler).
 */

// Logger: Logs all incoming requests (method, path, status, time)
app.use("*", logger());

// Pretty JSON: Makes JSON responses readable in the browser
app.use("*", prettyJSON());

// Secure Headers: Adds security-related HTTP headers
app.use("*", secureHeaders());

/**
 * STEP 3: ROOT ROUTE
 * 
 * This is the main landing page that lists all available endpoints
 */
app.get("/", (c) => {
  return c.json({
    message: "Welcome to the Hono Comprehensive Boilerplate!",
    documentation: {
      info: "This boilerplate covers ALL Hono capabilities",
      howToUse: "Visit any endpoint below to see examples",
    },
    endpoints: {
      basics: "/basic/*",
      middleware: "/middleware/*",
      middlewareUsage: "/middleware-usage/*",
      requestResponse: "/request-response/*",
      validation: "/validation/*",
      errors: "/errors/*",
      auth: "/auth/*",
      files: "/files/*",
      context: "/context/*",
      advanced: "/advanced/*",
    },
    tips: [
      "Check the console for logged requests",
      "Read comments in source files for detailed explanations",
      "Try different HTTP methods (GET, POST, PUT, DELETE)",
      "Test error scenarios to see error handling",
    ],
  });
});

/**
 * STEP 4: MOUNT ROUTE MODULES
 * 
 * Instead of defining all routes in one file, we organize them into modules.
 * The .route() method mounts a sub-application at a specific path.
 * 
 * Think of this like building blocks - each module is independent
 * but they all work together.
 */

app.route("/basic", basicRoutes);
app.route("/middleware", middlewareRoutes);
app.route("/middleware-usage", middlewareUsageRoutes);
app.route("/request-response", requestResponseRoutes);
app.route("/validation", validationRoutes);
app.route("/errors", errorRoutes);
app.route("/auth", authRoutes);
app.route("/files", fileRoutes);
app.route("/context", contextRoutes);
app.route("/advanced", advancedRoutes);

/**
 * STEP 5: 404 NOT FOUND HANDLER
 * 
 * This catches all requests that don't match any defined routes.
 * It runs AFTER all other routes have been checked.
 */
app.notFound((c) => {
  return c.json(
    {
      error: "Not Found",
      message: `The route ${c.req.path} does not exist`,
      availableRoutes: [
        "/",
        "/basic/*",
        "/middleware/*",
        "/middleware-usage/*",
        "/request-response/*",
        "/validation/*",
        "/errors/*",
        "/auth/*",
        "/files/*",
        "/context/*",
        "/advanced/*",
      ],
    },
    404
  );
});

/**
 * STEP 6: GLOBAL ERROR HANDLER
 * 
 * This catches ANY errors that occur in your application.
 * It's the safety net for your API.
 */
app.onError((err, c) => {
  console.error(`Global Error Handler: ${err.message}`);

  return c.json(
    {
      error: "Internal Server Error",
      message: err.message,
      tip: "Check the server console for more details",
    },
    500
  );
});

/**
 * STEP 7: START THE SERVER
 * 
 * Bun.serve() starts the HTTP server.
 * app.fetch is Hono's request handler - it processes all incoming requests.
 * 
 * The server listens on port 8000 by default. Set PORT to override it.
 */
if (import.meta.main) {
  const port = Number(Bun.env.PORT ?? 8000);

  console.log("🚀 Server starting...");
  console.log(`📚 Visit http://localhost:${port} for the API documentation`);
  console.log("💡 Run with: bun run dev (for auto-reload on changes)");

  Bun.serve({ port, fetch: app.fetch });
}
