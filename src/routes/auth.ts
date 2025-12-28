/**
 * AUTHENTICATION & AUTHORIZATION EXAMPLES
 * 
 * WHAT'S THE DIFFERENCE?
 * - Authentication: WHO you are (logging in)
 * - Authorization: WHAT you can do (permissions)
 * 
 * MENTAL MODEL:
 * Think of a nightclub:
 * - Authentication = Showing your ID at the door
 * - Authorization = VIP areas you're allowed to access
 */

import { Hono } from "hono";
import { cors } from "hono/cors";
import { bearerAuth } from "hono/bearer-auth";
import { basicAuth } from "hono/basic-auth";

export const authRoutes = new Hono();

/**
 * 1. CORS (Cross-Origin Resource Sharing)
 * 
 * CORS allows websites on different domains to access your API
 * Without CORS, browsers block these requests for security
 */

// Apply CORS to all routes in this module
authRoutes.use("/*", cors({
  origin: "*", // Allow all origins (use specific domains in production!)
  allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}));

authRoutes.get("/cors-test", (c) => {
  return c.json({
    message: "CORS is enabled!",
    note: "This endpoint can be accessed from any website",
    tip: "Check the 'Access-Control-Allow-Origin' header",
  });
});

/**
 * 2. BASIC AUTHENTICATION
 * 
 * Basic Auth sends username/password with each request
 * Format: Authorization: Basic base64(username:password)
 */
const basicAuthRoutes = new Hono();

basicAuthRoutes.use(
  "*",
  basicAuth({
    username: "admin",
    password: "secret123",
  })
);

basicAuthRoutes.get("/dashboard", (c) => {
  return c.json({
    message: "Welcome to the admin dashboard!",
    note: "You accessed this with Basic Auth",
    credentials: {
      username: "admin",
      password: "secret123",
    },
  });
});

// Mount basic auth routes
authRoutes.route("/basic", basicAuthRoutes);

/**
 * 3. BEARER TOKEN AUTHENTICATION
 * 
 * Bearer tokens are simpler - just a token in the header
 * Format: Authorization: Bearer <token>
 */
const bearerAuthRoutes = new Hono();

bearerAuthRoutes.use(
  "*",
  bearerAuth({
    token: "my-secret-token-12345",
  })
);

bearerAuthRoutes.get("/protected", (c) => {
  return c.json({
    message: "You accessed a bearer-protected route!",
    note: "Add header: Authorization: Bearer my-secret-token-12345",
  });
});

// Mount bearer auth routes
authRoutes.route("/bearer", bearerAuthRoutes);

/**
 * 4. JWT (JSON Web Tokens) - SIMULATED EXAMPLE
 * 
 * JWTs are self-contained tokens that include user info
 * They're signed, so they can't be tampered with
 * 
 * NOTE: This is a simplified example. In production, use proper JWT libraries!
 */

// Simulated JWT tokens (in production, properly sign these!)
const validTokens = new Map<string, { username: string; role: string }>();

// Login route - issues "JWT" token (simulated)
authRoutes.post("/jwt/login", async (c) => {
  const { username, password } = await c.req.json();

  // In a real app, check against database
  if (username === "demo" && password === "password123") {
    // Generate a fake token
    const token = `jwt-${crypto.randomUUID()}`;

    // Store token with user info
    validTokens.set(token, {
      username: username,
      role: "admin",
    });

    return c.json({
      message: "Login successful!",
      token: token,
      note: "Use this token in the Authorization header: Bearer <token>",
      hint: "This is a simulated JWT. In production, use proper JWT signing!",
    });
  }

  return c.json(
    {
      error: "Invalid credentials",
      hint: "Use username: demo, password: password123",
    },
    401
  );
});

// Protected route that requires JWT
authRoutes.use("/jwt/protected/*", async (c, next) => {
  const authHeader = c.req.header("Authorization");
  const token = authHeader?.replace("Bearer ", "");

  if (!token || !validTokens.has(token)) {
    return c.json({ error: "Invalid or missing token" }, 401);
  }

  // Token is valid
  await next();
});

authRoutes.get("/jwt/protected/profile", (c) => {
  const authHeader = c.req.header("Authorization");
  const token = authHeader?.replace("Bearer ", "");
  const user = validTokens.get(token!);

  return c.json({
    message: "JWT authentication successful!",
    user: user,
  });
});

authRoutes.get("/jwt/protected/admin", (c) => {
  const authHeader = c.req.header("Authorization");
  const token = authHeader?.replace("Bearer ", "");
  const user = validTokens.get(token!);

  // Check role-based authorization
  if (user?.role !== "admin") {
    return c.json(
      {
        error: "Forbidden",
        message: "Admin access required",
      },
      403
    );
  }

  return c.json({
    message: "Welcome to the admin area!",
    user: user,
  });
});

/**
 * 5. CUSTOM AUTHENTICATION MIDDLEWARE
 * 
 * Build your own authentication logic
 */
authRoutes.use("/custom/*", async (c, next) => {
  const apiKey = c.req.header("X-API-Key");

  // List of valid API keys (in production, check database)
  const validKeys = ["key-12345", "key-67890"];

  if (!apiKey || !validKeys.includes(apiKey)) {
    return c.json(
      {
        error: "Unauthorized",
        message: "Valid API key required",
        hint: "Add header: X-API-Key: key-12345",
      },
      401
    );
  }

  // API key is valid, continue
  await next();
});

authRoutes.get("/custom/data", (c) => {
  return c.json({
    message: "Custom authentication successful!",
    data: { secret: "This is protected data" },
  });
});

/**
 * 6. SESSION-BASED AUTHENTICATION (SIMPLIFIED)
 * 
 * In real apps, you'd use a session store (Redis, database, etc.)
 */
const sessions = new Map<string, { userId: string; username: string }>();

authRoutes.post("/session/login", async (c) => {
  const { username, password } = await c.req.json();

  if (username === "user" && password === "pass123") {
    // Generate session ID
    const sessionId = crypto.randomUUID();

    // Store session
    sessions.set(sessionId, {
      userId: "123",
      username: username,
    });

    // Set cookie
    c.header("Set-Cookie", `session_id=${sessionId}; Path=/; HttpOnly`);

    return c.json({
      message: "Login successful!",
      sessionId: sessionId,
    });
  }

  return c.json({ error: "Invalid credentials" }, 401);
});

authRoutes.get("/session/profile", (c) => {
  const cookie = c.req.header("Cookie");
  const sessionId = cookie?.split("session_id=")[1]?.split(";")[0];

  if (!sessionId || !sessions.has(sessionId)) {
    return c.json({ error: "Not authenticated" }, 401);
  }

  const session = sessions.get(sessionId)!;

  return c.json({
    message: "Session authenticated!",
    user: session,
  });
});

authRoutes.post("/session/logout", (c) => {
  const cookie = c.req.header("Cookie");
  const sessionId = cookie?.split("session_id=")[1]?.split(";")[0];

  if (sessionId) {
    sessions.delete(sessionId);
  }

  c.header("Set-Cookie", "session_id=; Path=/; HttpOnly; Max-Age=0");

  return c.json({ message: "Logged out successfully" });
});

/**
 * 7. ROLE-BASED ACCESS CONTROL (RBAC)
 */
interface HonoContext {
  req: {
    header: (name: string) => string | undefined;
  };
  json: (data: any, status?: number) => Response;
}

const createRoleMiddleware = (allowedRoles: string[]) => {
  return async (c: HonoContext, next: () => Promise<void>) => {
    // In a real app, get user role from JWT/session
    const userRole = c.req.header("X-User-Role");

    if (!userRole || !allowedRoles.includes(userRole)) {
      return c.json(
        {
          error: "Forbidden",
          message: `This route requires one of: ${allowedRoles.join(", ")}`,
        },
        403
      );
    }

    await next();
  };
};

authRoutes.get(
  "/rbac/admin",
  createRoleMiddleware(["admin"]),
  (c) => {
    return c.json({
      message: "Admin access granted",
      note: "Add header: X-User-Role: admin",
    });
  }
);

authRoutes.get(
  "/rbac/moderator",
  createRoleMiddleware(["admin", "moderator"]),
  (c) => {
    return c.json({
      message: "Moderator access granted",
      note: "Add header: X-User-Role: admin or X-User-Role: moderator",
    });
  }
);

/**
 * 8. PUBLIC vs PRIVATE ROUTES
 */
authRoutes.get("/public", (c) => {
  return c.json({
    message: "This is a public route",
    note: "No authentication required",
  });
});

authRoutes.get("/private", bearerAuth({ token: "secret" }), (c) => {
  return c.json({
    message: "This is a private route",
    note: "Authentication required",
  });
});

/**
 * OVERVIEW
 */
authRoutes.get("/", (c) => {
  return c.json({
    module: "Authentication & Authorization",
    description: "Learn how to secure your API",
    concepts: {
      Authentication: "Verifying WHO the user is",
      Authorization: "Determining WHAT the user can do",
      "Common methods": [
        "Basic Auth (username/password)",
        "Bearer Tokens (simple tokens)",
        "JWT (self-contained tokens)",
        "API Keys (for services)",
        "Sessions (cookie-based)",
      ],
    },
    routes: {
      "GET /cors-test": "CORS enabled endpoint",
      "GET /basic/dashboard": "Basic authentication (user: admin, pass: secret123)",
      "GET /bearer/protected": "Bearer token auth (token: my-secret-token-12345)",
      "POST /jwt/login": "Get JWT token (user: demo, pass: password123)",
      "GET /jwt/protected/profile": "JWT protected route",
      "GET /jwt/protected/admin": "JWT + role check",
      "GET /custom/data": "Custom API key auth (X-API-Key: key-12345)",
      "POST /session/login": "Session login",
      "GET /session/profile": "Session protected",
      "POST /session/logout": "Session logout",
      "GET /rbac/admin": "Role-based access (admin only)",
      "GET /rbac/moderator": "Role-based access (admin or moderator)",
      "GET /public": "Public route (no auth)",
      "GET /private": "Private route (needs token)",
    },
    testingTips: {
      "Basic Auth": "Add header: Authorization: Basic base64(admin:secret123)",
      "Bearer Token": "Add header: Authorization: Bearer my-secret-token-12345",
      JWT: "First call /jwt/login to get token, then use it in Authorization header",
      "API Key": "Add header: X-API-Key: key-12345",
      Session: "Call /session/login first, then cookie is set automatically",
    },
  });
});
