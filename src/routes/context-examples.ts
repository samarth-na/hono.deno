/**
 * CONTEXT & ENVIRONMENT EXAMPLES
 * 
 * The Context (c) object is the heart of Hono
 * It contains everything about the request and response
 */

import { Hono } from "hono";

export const contextRoutes = new Hono();

/**
 * 1. CONTEXT BASICS
 * 
 * The context (c) provides access to:
 * - Request (c.req)
 * - Response methods (c.json, c.text, c.html, etc.)
 * - Environment variables (c.env)
 * - Custom data storage (c.set, c.get)
 */
contextRoutes.get("/basics", (c) => {
  return c.json({
    message: "Context basics",
    availableMethods: {
      request: "c.req - Access request data",
      responses: "c.json(), c.text(), c.html(), etc.",
      headers: "c.header() - Set response headers",
      status: "c.status() - Set status code",
      redirect: "c.redirect() - Redirect to another URL",
      environment: "c.env - Access environment variables",
      storage: "c.set() and c.get() - Store/retrieve data",
    },
  });
});

/**
 * 2. REQUEST INFORMATION FROM CONTEXT
 */
contextRoutes.get("/request-info", (c) => {
  return c.json({
    path: c.req.path,
    method: c.req.method,
    url: c.req.url,
    headers: {
      userAgent: c.req.header("User-Agent"),
      accept: c.req.header("Accept"),
    },
  });
});

/**
 * 3. ENVIRONMENT VARIABLES
 * 
 * Access environment variables through context
 */
contextRoutes.get("/env", (c) => {
  // In Deno, environment variables are accessed via Deno.env
  const nodeEnv = Deno.env.get("NODE_ENV") || "development";
  const port = Deno.env.get("PORT") || "8000";

  return c.json({
    message: "Environment variables",
    environment: nodeEnv,
    port: port,
    note: "Set environment variables before starting the server",
    example: "NODE_ENV=production PORT=3000 deno task start",
  });
});

/**
 * 4. RESPONSE BUILDER PATTERN
 */
contextRoutes.get("/builder", (c) => {
  // Set status and header first
  c.status(200);
  c.header("X-Custom-Header", "Builder Pattern");
  
  // Then return JSON
  return c.json({
    message: "Using builder pattern",
    note: "You can call methods like .status() and .header() before .json()",
  });
});

/**
 * 5. SETTING MULTIPLE HEADERS
 */
contextRoutes.get("/headers", (c) => {
  c.header("X-Header-1", "Value 1");
  c.header("X-Header-2", "Value 2");
  c.header("X-Header-3", "Value 3");

  return c.json({
    message: "Multiple headers set",
    note: "Check the response headers",
  });
});

/**
 * 6. CONTENT TYPES
 */
contextRoutes.get("/content-types/json", (c) => {
  return c.json({ type: "JSON response" });
});

contextRoutes.get("/content-types/text", (c) => {
  return c.text("Plain text response");
});

contextRoutes.get("/content-types/html", (c) => {
  return c.html("<h1>HTML Response</h1><p>This is HTML</p>");
});

/**
 * 7. EXECUTION CONTEXT
 */
contextRoutes.get("/execution", async (c) => {
  const startTime = Date.now();

  // Simulate some async work
  await new Promise((resolve) => setTimeout(resolve, 50));

  const endTime = Date.now();

  return c.json({
    message: "Execution context",
    duration: `${endTime - startTime}ms`,
    timestamp: new Date().toISOString(),
  });
});

/**
 * 8. REQUEST BODY HELPERS
 */
contextRoutes.post("/body-helpers", async (c) => {
  // Different ways to parse request body
  const contentType = c.req.header("Content-Type");

  if (contentType?.includes("application/json")) {
    const data = await c.req.json();
    return c.json({ type: "JSON", data });
  } else if (contentType?.includes("text/plain")) {
    const data = await c.req.text();
    return c.json({ type: "Text", data });
  } else if (contentType?.includes("form")) {
    const data = await c.req.formData();
    return c.json({ type: "Form Data", fields: Object.fromEntries(data) });
  }

  return c.json({ error: "Unsupported content type" }, 400);
});

/**
 * 9. PRETTY PRINT JSON
 */
contextRoutes.get("/pretty-json", (c) => {
  const data = {
    users: [
      { id: 1, name: "Alice", email: "alice@example.com" },
      { id: 2, name: "Bob", email: "bob@example.com" },
    ],
    metadata: {
      total: 2,
      page: 1,
    },
  };

  // The prettyJSON middleware (applied globally) makes this readable
  return c.json(data);
});

/**
 * 10. EXECUTION ID (Request Tracking)
 */
contextRoutes.use("/tracked/*", async (c, next) => {
  // Generate unique ID for this request
  const requestId = crypto.randomUUID();
  c.header("X-Request-ID", requestId);

  console.log(`[${requestId}] ${c.req.method} ${c.req.path}`);

  await next();

  console.log(`[${requestId}] Response sent`);
});

contextRoutes.get("/tracked/endpoint", (c) => {
  return c.json({
    message: "This request is tracked",
    note: "Check the X-Request-ID header and server logs",
  });
});

/**
 * OVERVIEW
 */
contextRoutes.get("/", (c) => {
  return c.json({
    module: "Context & Environment",
    description: "Understanding the Hono Context object",
    concepts: {
      "What is Context?": "The 'c' parameter in route handlers",
      "It provides": [
        "Access to request data (c.req)",
        "Response helpers (c.json, c.text, etc.)",
        "Header management (c.header)",
        "Status codes (c.status)",
        "Environment variables (c.env)",
        "Data storage (c.set, c.get)",
      ],
    },
    routes: {
      "GET /basics": "Context basics overview",
      "GET /request-info": "Request information from context",
      "GET /env": "Environment variables",
      "GET /builder": "Response builder pattern",
      "GET /headers": "Setting multiple headers",
      "GET /content-types/*": "Different content type responses",
      "GET /execution": "Execution context and timing",
      "POST /body-helpers": "Request body parsing helpers",
      "GET /pretty-json": "Pretty printed JSON",
      "GET /tracked/endpoint": "Request tracking with unique ID",
    },
  });
});
