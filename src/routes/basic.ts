/**
 * BASIC ROUTING EXAMPLES
 * 
 * This file demonstrates the fundamental routing capabilities in Hono.
 * 
 * WHAT IS A ROUTE?
 * A route is a combination of:
 * 1. HTTP Method (GET, POST, PUT, DELETE, etc.)
 * 2. Path (like /hello or /users/:id)
 * 3. Handler function (what to do when the route is accessed)
 */

import { Hono } from "hono";

// Create a new Hono instance for this module
export const basicRoutes = new Hono();

/**
 * 1. SIMPLE GET ROUTE
 * 
 * GET requests are used to RETRIEVE data
 * Think of it like asking a question - you want information back
 */
basicRoutes.get("/hello", (c) => {
  // c is the "Context" - it contains everything about the request and response
  return c.text("Hello from Hono!"); // .text() returns plain text
});

/**
 * 2. JSON RESPONSE
 * 
 * Most modern APIs return JSON (JavaScript Object Notation)
 * JSON is the standard format for sending structured data
 */
basicRoutes.get("/json", (c) => {
  return c.json({
    message: "This is a JSON response",
    data: {
      framework: "Hono",
      language: "TypeScript",
      runtime: "Deno",
    },
    timestamp: new Date().toISOString(),
  });
});

/**
 * 3. DYNAMIC ROUTES (Path Parameters)
 * 
 * :name is a PARAMETER - it's a placeholder that can match any value
 * For example:
 * - /user/john -> name will be "john"
 * - /user/alice -> name will be "alice"
 */
basicRoutes.get("/user/:name", (c) => {
  // Extract the parameter using c.req.param()
  const name = c.req.param("name");

  return c.json({
    message: `Hello, ${name}!`,
    parameter: name,
  });
});

/**
 * 4. MULTIPLE PARAMETERS
 * 
 * You can have multiple parameters in a single route
 */
basicRoutes.get("/users/:userId/posts/:postId", (c) => {
  const userId = c.req.param("userId");
  const postId = c.req.param("postId");

  return c.json({
    message: "Fetching a specific post for a specific user",
    userId: userId,
    postId: postId,
    example: `User ${userId} created post ${postId}`,
  });
});

/**
 * 5. QUERY PARAMETERS
 * 
 * Query parameters come after the ? in a URL
 * Example: /search?q=hono&limit=10
 * 
 * They're used for optional filters, sorting, pagination, etc.
 */
basicRoutes.get("/search", (c) => {
  // Get query parameters using c.req.query()
  const query = c.req.query("q"); // What to search for
  const limit = c.req.query("limit") || "10"; // How many results (default 10)
  const page = c.req.query("page") || "1"; // Which page (default 1)

  return c.json({
    message: "Search endpoint",
    searchQuery: query,
    limit: limit,
    page: page,
    tip: "Try: /basic/search?q=hono&limit=5&page=2",
  });
});

/**
 * 6. POST REQUEST (Creating Data)
 * 
 * POST is used to CREATE new resources
 * Think of it like submitting a form
 */
basicRoutes.post("/create-user", async (c) => {
  // Parse the JSON body from the request
  const body = await c.req.json();

  // In a real app, you'd save this to a database
  // For now, we'll just echo it back
  return c.json(
    {
      message: "User created successfully!",
      user: body,
      note: "In a real app, this would be saved to a database",
    },
    201 // 201 = Created (HTTP status code)
  );
});

/**
 * 7. PUT REQUEST (Updating Data)
 * 
 * PUT is used to UPDATE existing resources
 * Usually replaces the entire resource
 */
basicRoutes.put("/update-user/:id", async (c) => {
  const userId = c.req.param("id");
  const body = await c.req.json();

  return c.json({
    message: `User ${userId} updated successfully!`,
    updatedData: body,
    note: "PUT typically replaces the entire resource",
  });
});

/**
 * 8. PATCH REQUEST (Partial Update)
 * 
 * PATCH is used to PARTIALLY update a resource
 * Only updates the fields you send
 */
basicRoutes.patch("/update-user/:id", async (c) => {
  const userId = c.req.param("id");
  const body = await c.req.json();

  return c.json({
    message: `User ${userId} partially updated!`,
    updatedFields: body,
    note: "PATCH only updates specific fields, not the whole resource",
  });
});

/**
 * 9. DELETE REQUEST
 * 
 * DELETE is used to REMOVE resources
 */
basicRoutes.delete("/delete-user/:id", (c) => {
  const userId = c.req.param("id");

  return c.json({
    message: `User ${userId} deleted successfully!`,
    note: "In a real app, this would remove the user from the database",
  });
});

/**
 * 10. WILDCARD ROUTES
 * 
 * The * matches anything
 * Useful for catch-all routes
 */
basicRoutes.get("/wildcard/*", (c) => {
  // Get the full path
  const fullPath = c.req.path;

  return c.json({
    message: "Wildcard route matched!",
    path: fullPath,
    note: "This route matches /basic/wildcard/* where * is anything",
  });
});

/**
 * 11. MULTIPLE HTTP METHODS ON SAME PATH
 * 
 * You can have the same path but different methods
 */
basicRoutes.get("/resource", (c) => {
  return c.json({ method: "GET", action: "Retrieving resource" });
});

basicRoutes.post("/resource", (c) => {
  return c.json({ method: "POST", action: "Creating resource" });
});

basicRoutes.delete("/resource", (c) => {
  return c.json({ method: "DELETE", action: "Deleting resource" });
});

/**
 * 12. CHAINING METHODS
 * 
 * You can chain methods using .on() or define them with .all()
 */
basicRoutes.all("/all-methods", (c) => {
  return c.json({
    message: "This route accepts ALL HTTP methods",
    method: c.req.method,
    note: "GET, POST, PUT, DELETE, PATCH, etc. all work here",
  });
});

/**
 * 13. DIFFERENT RESPONSE TYPES
 */
basicRoutes.get("/html", (c) => {
  return c.html("<h1>Hello HTML!</h1><p>This is an HTML response</p>");
});

basicRoutes.get("/redirect", (c) => {
  return c.redirect("/basic/hello"); // Redirects to another route
});

basicRoutes.get("/custom-status", (c) => {
  return c.json({ message: "Custom status code" }, 418); // 418 I'm a teapot
});

/**
 * 14. ROUTE OVERVIEW
 * 
 * Lists all available routes in this module
 */
basicRoutes.get("/", (c) => {
  return c.json({
    module: "Basic Routing Examples",
    description: "Learn fundamental routing concepts",
    routes: {
      "GET /hello": "Simple text response",
      "GET /json": "JSON response example",
      "GET /user/:name": "Dynamic route with parameter",
      "GET /users/:userId/posts/:postId": "Multiple parameters",
      "GET /search": "Query parameters example",
      "POST /create-user": "Create a user (POST request)",
      "PUT /update-user/:id": "Update a user (PUT request)",
      "PATCH /update-user/:id": "Partial update (PATCH request)",
      "DELETE /delete-user/:id": "Delete a user",
      "GET /wildcard/*": "Wildcard route example",
      "GET|POST|DELETE /resource": "Multiple methods, same path",
      "ALL /all-methods": "Accepts all HTTP methods",
      "GET /html": "HTML response",
      "GET /redirect": "Redirect example",
      "GET /custom-status": "Custom HTTP status code",
    },
  });
});
