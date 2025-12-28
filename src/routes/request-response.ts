/**
 * REQUEST & RESPONSE HANDLING
 * 
 * This file shows how to work with HTTP requests and responses in Hono.
 * 
 * UNDERSTANDING HTTP:
 * - Request: What the client sends to the server
 * - Response: What the server sends back
 */

import { Hono } from "hono";

export const requestResponseRoutes = new Hono();

/**
 * 1. READING REQUEST HEADERS
 * 
 * Headers contain metadata about the request
 * Common headers: Content-Type, Authorization, User-Agent, etc.
 */
requestResponseRoutes.get("/headers", (c) => {
  // Get a specific header
  const userAgent = c.req.header("User-Agent");
  const contentType = c.req.header("Content-Type");
  const customHeader = c.req.header("X-Custom-Header");

  // Get all headers
  const allHeaders = c.req.raw.headers;

  return c.json({
    message: "Request headers example",
    specificHeaders: {
      userAgent: userAgent || "Not provided",
      contentType: contentType || "Not provided",
      customHeader: customHeader || "Not provided",
    },
    note: "Try sending custom headers with your request",
  });
});

/**
 * 2. READING REQUEST BODY (JSON)
 * 
 * The body contains the main data of the request
 * Most common format is JSON
 */
requestResponseRoutes.post("/body/json", async (c) => {
  // Parse JSON body
  const body = await c.req.json();

  return c.json({
    message: "Received JSON body",
    receivedData: body,
    tip: "Send a POST request with JSON in the body",
  });
});

/**
 * 3. READING REQUEST BODY (TEXT)
 * 
 * Sometimes you receive plain text instead of JSON
 */
requestResponseRoutes.post("/body/text", async (c) => {
  // Parse text body
  const text = await c.req.text();

  return c.json({
    message: "Received text body",
    receivedText: text,
    length: text.length,
  });
});

/**
 * 4. READING REQUEST BODY (FORM DATA)
 * 
 * Form data is how HTML forms typically send data
 */
requestResponseRoutes.post("/body/form", async (c) => {
  // Parse form data
  const formData = await c.req.formData();

  // Convert FormData to a regular object
  const data: Record<string, string> = {};
  formData.forEach((value, key) => {
    data[key] = value.toString();
  });

  return c.json({
    message: "Received form data",
    fields: data,
    tip: "Send a POST request with Content-Type: application/x-www-form-urlencoded",
  });
});

/**
 * 5. READING URL (Path and Query)
 * 
 * The URL contains lots of useful information
 */
requestResponseRoutes.get("/url-info", (c) => {
  const url = new URL(c.req.url);

  return c.json({
    message: "URL information",
    fullUrl: c.req.url,
    path: c.req.path,
    method: c.req.method,
    query: c.req.query(),
    urlParts: {
      protocol: url.protocol,
      host: url.host,
      pathname: url.pathname,
      search: url.search,
    },
  });
});

/**
 * 6. SETTING RESPONSE HEADERS
 * 
 * You can add custom headers to your responses
 */
requestResponseRoutes.get("/response-headers", (c) => {
  // Set custom headers
  c.header("X-Custom-Header", "Hello from Hono");
  c.header("X-API-Version", "1.0.0");
  c.header("X-Powered-By", "Hono + Deno");

  return c.json({
    message: "Response with custom headers",
    note: "Check the response headers in your browser's dev tools",
  });
});

/**
 * 7. DIFFERENT RESPONSE TYPES
 */

// Plain text response
requestResponseRoutes.get("/response/text", (c) => {
  return c.text("This is a plain text response");
});

// JSON response (most common for APIs)
requestResponseRoutes.get("/response/json", (c) => {
  return c.json({
    type: "JSON response",
    data: { message: "Hello, JSON!" },
  });
});

// HTML response
requestResponseRoutes.get("/response/html", (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html>
      <head><title>Hono HTML Response</title></head>
      <body>
        <h1>Hello from Hono!</h1>
        <p>This is an HTML response</p>
      </body>
    </html>
  `);
});

// Redirect response
requestResponseRoutes.get("/response/redirect", (c) => {
  return c.redirect("/request-response/response/text");
});

/**
 * 8. RESPONSE WITH DIFFERENT STATUS CODES
 * 
 * HTTP status codes tell the client what happened:
 * - 200: OK (success)
 * - 201: Created (resource created successfully)
 * - 400: Bad Request (client error)
 * - 401: Unauthorized (authentication required)
 * - 404: Not Found
 * - 500: Internal Server Error
 */
requestResponseRoutes.get("/status/ok", (c) => {
  return c.json({ message: "Everything is OK" }, 200);
});

requestResponseRoutes.post("/status/created", (c) => {
  return c.json({ message: "Resource created" }, 201);
});

requestResponseRoutes.get("/status/bad-request", (c) => {
  return c.json({ error: "Bad request example" }, 400);
});

requestResponseRoutes.get("/status/unauthorized", (c) => {
  return c.json({ error: "Unauthorized example" }, 401);
});

requestResponseRoutes.get("/status/not-found", (c) => {
  return c.json({ error: "Not found example" }, 404);
});

requestResponseRoutes.get("/status/server-error", (c) => {
  return c.json({ error: "Server error example" }, 500);
});

/**
 * 9. COOKIES
 * 
 * Cookies are small pieces of data stored in the browser
 */
requestResponseRoutes.get("/cookie/set", (c) => {
  // Set a cookie
  c.res.headers.set(
    "Set-Cookie",
    "session=abc123; Path=/; HttpOnly; Max-Age=3600"
  );

  return c.json({
    message: "Cookie has been set",
    cookieName: "session",
    value: "abc123",
    expiresIn: "1 hour",
  });
});

requestResponseRoutes.get("/cookie/read", (c) => {
  // Read cookies from the request
  const cookieHeader = c.req.header("Cookie");

  return c.json({
    message: "Reading cookies",
    cookies: cookieHeader || "No cookies found",
    note: "Visit /cookie/set first to set a cookie",
  });
});

/**
 * 10. CONTENT NEGOTIATION
 * 
 * Return different content based on what the client accepts
 */
requestResponseRoutes.get("/content-negotiation", (c) => {
  const acceptHeader = c.req.header("Accept");

  if (acceptHeader?.includes("text/html")) {
    return c.html("<h1>HTML Response</h1>");
  } else if (acceptHeader?.includes("application/json")) {
    return c.json({ message: "JSON Response" });
  } else {
    return c.text("Plain Text Response");
  }
});

/**
 * 11. STREAMING RESPONSE
 * 
 * Stream data instead of sending it all at once
 * Useful for large files or real-time data
 */
requestResponseRoutes.get("/stream", (c) => {
  let count = 0;

  // Create a readable stream
  const stream = new ReadableStream({
    start(controller) {
      const interval = setInterval(() => {
        count++;
        const message = `Message ${count}\n`;
        controller.enqueue(new TextEncoder().encode(message));

        if (count >= 10) {
          clearInterval(interval);
          controller.close();
        }
      }, 500); // Send a message every 500ms
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain",
      "Transfer-Encoding": "chunked",
    },
  });
});

/**
 * 12. RAW REQUEST/RESPONSE
 * 
 * Access the underlying Web Standard Request/Response
 */
requestResponseRoutes.get("/raw-request", (c) => {
  // Access the raw Request object
  const rawRequest = c.req.raw;

  return c.json({
    message: "Raw request information",
    method: rawRequest.method,
    url: rawRequest.url,
    note: "c.req.raw gives you the underlying Request object",
  });
});

/**
 * 13. MULTIPLE QUERY PARAMETERS WITH SAME NAME
 * 
 * Sometimes URLs have multiple values for the same parameter
 * Example: /search?tag=javascript&tag=typescript&tag=deno
 */
requestResponseRoutes.get("/multi-query", (c) => {
  // Get all values for a query parameter
  const url = new URL(c.req.url);
  const tags = url.searchParams.getAll("tag");

  return c.json({
    message: "Multiple query parameters",
    tags: tags,
    example: "Try: /request-response/multi-query?tag=js&tag=ts&tag=deno",
  });
});

/**
 * 14. REQUEST METHOD CHECKING
 * 
 * Check what HTTP method was used
 */
requestResponseRoutes.all("/method-check", (c) => {
  const method = c.req.method;

  return c.json({
    message: "Method checking example",
    usedMethod: method,
    note: "This route accepts all HTTP methods",
  });
});

/**
 * OVERVIEW
 */
requestResponseRoutes.get("/", (c) => {
  return c.json({
    module: "Request & Response Handling",
    description: "Learn how to work with HTTP requests and responses",
    routes: {
      "GET /headers": "Read request headers",
      "POST /body/json": "Read JSON body",
      "POST /body/text": "Read text body",
      "POST /body/form": "Read form data",
      "GET /url-info": "Get URL information",
      "GET /response-headers": "Set custom response headers",
      "GET /response/text": "Plain text response",
      "GET /response/json": "JSON response",
      "GET /response/html": "HTML response",
      "GET /response/redirect": "Redirect response",
      "GET /status/*": "Different HTTP status codes",
      "GET /cookie/set": "Set a cookie",
      "GET /cookie/read": "Read cookies",
      "GET /content-negotiation": "Content negotiation",
      "GET /stream": "Streaming response",
      "GET /raw-request": "Raw request object",
      "GET /multi-query": "Multiple query parameters",
      "ALL /method-check": "Check request method",
    },
  });
});
