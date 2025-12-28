/**
 * ERROR HANDLING EXAMPLES
 * 
 * WHAT IS ERROR HANDLING?
 * Error handling is how your API deals with things going wrong.
 * Good error handling:
 * - Prevents crashes
 * - Gives helpful error messages
 * - Logs errors for debugging
 * - Returns appropriate HTTP status codes
 * 
 * THINK OF IT LIKE:
 * A safety net that catches problems before they crash your app
 */

import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";

export const errorRoutes = new Hono();

/**
 * 1. BASIC ERROR (Throwing an Error)
 * 
 * When you throw an error, Hono's global error handler catches it
 */
errorRoutes.get("/throw-error", () => {
  throw new Error("This is a basic error!");
});

/**
 * 2. HTTP EXCEPTION (Recommended Way)
 * 
 * HTTPException lets you specify the status code and message
 * This is the BEST PRACTICE for throwing errors in Hono
 */
errorRoutes.get("/http-exception", () => {
  throw new HTTPException(404, { message: "Resource not found!" });
});

/**
 * 3. CUSTOM ERROR MESSAGES
 */
errorRoutes.get("/custom-error", () => {
  throw new HTTPException(400, {
    message: "Invalid request: Missing required parameters",
  });
});

/**
 * 4. ERROR WITH ADDITIONAL DATA
 */
errorRoutes.get("/error-with-data", () => {
  const error = new HTTPException(422, {
    message: "Validation failed",
  });

  // You can attach additional data
  throw error;
});

/**
 * 5. CONDITIONAL ERRORS
 */
errorRoutes.get("/user/:id", (c) => {
  const userId = c.req.param("id");

  // Simulate checking if user exists
  if (userId === "0") {
    throw new HTTPException(404, {
      message: `User with ID ${userId} not found`,
    });
  }

  return c.json({
    message: "User found",
    userId: userId,
  });
});

/**
 * 6. TRY-CATCH ERROR HANDLING
 * 
 * Use try-catch when you're doing operations that might fail
 */
errorRoutes.get("/try-catch", (c) => {
  try {
    // Simulate an operation that might fail
    const data = JSON.parse("invalid json");

    return c.json({ data });
  } catch (error) {
    console.error("Error parsing JSON:", error);

    return c.json(
      {
        error: "Failed to parse data",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

/**
 * 7. ASYNC ERROR HANDLING
 */
errorRoutes.get("/async-error", async (_c) => {
  // Simulate an async operation that fails
  await new Promise((_, reject) => {
    setTimeout(() => reject(new Error("Async operation failed")), 100);
  });

  // This won't be reached because the promise rejects
  return _c.json({ message: "This won't be returned" });
});

/**
 * 8. VALIDATION ERRORS
 */
errorRoutes.post("/validate", async (c) => {
  const body = await c.req.json();

  // Check if required fields exist
  if (!body.name) {
    throw new HTTPException(400, {
      message: "Validation error: 'name' field is required",
    });
  }

  if (!body.email) {
    throw new HTTPException(400, {
      message: "Validation error: 'email' field is required",
    });
  }

  return c.json({
    message: "Validation passed",
    data: body,
  });
});

/**
 * 9. MULTIPLE ERROR TYPES
 */
errorRoutes.get("/multiple-errors/:action", (c) => {
  const action = c.req.param("action");

  switch (action) {
    case "notfound":
      throw new HTTPException(404, { message: "Not found error" });
    case "unauthorized":
      throw new HTTPException(401, { message: "Unauthorized error" });
    case "forbidden":
      throw new HTTPException(403, { message: "Forbidden error" });
    case "badrequest":
      throw new HTTPException(400, { message: "Bad request error" });
    case "servererror":
      throw new HTTPException(500, { message: "Internal server error" });
    default:
      return c.json({ message: "No error - everything is fine!" });
  }
});

/**
 * 10. GRACEFUL ERROR RESPONSES
 * 
 * Return errors without throwing
 */
errorRoutes.get("/graceful-error", (c) => {
  // Instead of throwing, just return an error response
  return c.json(
    {
      error: "Something went wrong",
      message: "This is a graceful error response",
      code: "ERR_EXAMPLE",
    },
    400
  );
});

/**
 * 11. ERROR LOGGING
 */
errorRoutes.get("/logged-error", (c) => {
  try {
    // Simulate an operation
    throw new Error("Something unexpected happened");
  } catch (error) {
    // Log the error for debugging
    console.error("❌ Error occurred:", {
      timestamp: new Date().toISOString(),
      path: c.req.path,
      method: c.req.method,
      error: error instanceof Error ? error.message : "Unknown",
    });

    // Return user-friendly error
    return c.json(
      {
        error: "An error occurred",
        message: "Our team has been notified",
      },
      500
    );
  }
});

/**
 * 12. CUSTOM ERROR CLASS
 */
class DatabaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseError";
  }
}

errorRoutes.get("/custom-error-class", (c) => {
  try {
    // Simulate database error
    throw new DatabaseError("Failed to connect to database");
  } catch (_error) {
    if (_error instanceof DatabaseError) {
      return c.json(
        {
          error: "Database error",
          message: _error.message,
          type: _error.name,
        },
        503 // Service Unavailable
      );
    }

    throw _error;
  }
});

/**
 * 13. ROUTE-SPECIFIC ERROR HANDLER
 * 
 * Add error handling middleware for specific routes
 */
errorRoutes.get(
  "/protected-route",
  async (c, next) => {
    try {
      await next();
    } catch (error) {
      console.error("Protected route error:", error);

      return c.json(
        {
          error: "Protected route error",
          message: "An error occurred in the protected area",
        },
        500
      );
    }
  },
  () => {
    throw new Error("Error in protected route");
  }
);

/**
 * 14. ERROR RECOVERY
 * 
 * Try to recover from errors with fallback values
 */
errorRoutes.get("/error-recovery", (c) => {
  let userData;

  try {
    // Try to get user data (simulate failure)
    throw new Error("Database connection failed");
  } catch (error) {
    console.error("Failed to fetch user data, using default");

    // Fallback to default values
    userData = {
      id: 0,
      name: "Guest",
      email: "guest@example.com",
    };
  }

  return c.json({
    message: "Data retrieved with error recovery",
    data: userData,
    note: "We returned default data when the real fetch failed",
  });
});

/**
 * HTTP STATUS CODES REFERENCE
 */
errorRoutes.get("/status-codes", (c) => {
  return c.json({
    statusCodes: {
      "2xx Success": {
        200: "OK - Request succeeded",
        201: "Created - Resource created",
        204: "No Content - Success but no data to return",
      },
      "4xx Client Errors": {
        400: "Bad Request - Invalid request",
        401: "Unauthorized - Authentication required",
        403: "Forbidden - No permission",
        404: "Not Found - Resource doesn't exist",
        422: "Unprocessable Entity - Validation failed",
        429: "Too Many Requests - Rate limited",
      },
      "5xx Server Errors": {
        500: "Internal Server Error - Something went wrong",
        502: "Bad Gateway - Invalid response from upstream",
        503: "Service Unavailable - Server down",
      },
    },
  });
});

/**
 * OVERVIEW
 */
errorRoutes.get("/", (c) => {
  return c.json({
    module: "Error Handling Examples",
    description: "Learn how to handle errors gracefully",
    concepts: {
      "Why error handling?": [
        "Prevent crashes",
        "Provide helpful feedback",
        "Log errors for debugging",
        "Maintain security (don't leak sensitive info)",
      ],
      "Best practices": [
        "Use HTTPException for HTTP errors",
        "Log errors with context",
        "Return user-friendly messages",
        "Use appropriate status codes",
        "Never expose sensitive internal details",
      ],
    },
    routes: {
      "GET /throw-error": "Basic error throwing",
      "GET /http-exception": "HTTP Exception (best practice)",
      "GET /custom-error": "Custom error messages",
      "GET /error-with-data": "Errors with additional data",
      "GET /user/:id": "Conditional errors (try id=0)",
      "GET /try-catch": "Try-catch error handling",
      "GET /async-error": "Async error handling",
      "POST /validate": "Validation errors",
      "GET /multiple-errors/:action": "Different error types",
      "GET /graceful-error": "Graceful error responses",
      "GET /logged-error": "Error logging",
      "GET /custom-error-class": "Custom error classes",
      "GET /protected-route": "Route-specific error handling",
      "GET /error-recovery": "Error recovery with fallbacks",
      "GET /status-codes": "HTTP status codes reference",
    },
  });
});
