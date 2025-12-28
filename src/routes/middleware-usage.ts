/**
 * MIDDLEWARE USAGE EXAMPLES
 * 
 * This file demonstrates how to use the custom middleware from src/middleware/
 */

import { Hono } from "hono";
import {
  uploadMiddleware,
  validateImage,
  multipleFiles,
  calculateFileHash,
  formatFileSize,
  type FileInfo,
} from "../middleware/uploads.ts";
import {
  requestLogger,
  addRequestId,
  securityHeaders,
  corsHelper,
  rateLimiter,
  cacheControl,
  requireApiKey,
} from "../middleware/utils.ts";

// Extend context variables with middleware types
type Variables = {
  requestId?: string;
  apiKey?: string;
  files?: FileInfo | FileInfo[];
};

// Create app with typed context variables
const app = new Hono<{ Variables: Variables }>();

/**
 * EXAMPLE 1: Request Logger & Request ID
 */
app.use("*", requestLogger);
app.use("*", addRequestId);

/**
 * EXAMPLE 2: Security Headers
 */
app.use("*", securityHeaders);

/**
 * EXAMPLE 3: CORS Configuration
 */
app.use(
  "/api/*",
  corsHelper({
    origin: ["http://localhost:3000", "https://example.com"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

/**
 * EXAMPLE 4: Rate Limiting
 */
app.use(
  "/api/*",
  rateLimiter({
    windowMs: 60000, // 1 minute
    max: 10, // 10 requests per minute
  })
);

/**
 * EXAMPLE 5: Single File Upload with Validation
 */
app.post(
  "/api/upload/document",
  uploadMiddleware({
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ["application/pdf", "text/plain", "application/msword"],
    fieldName: "document",
  }),
  async (c) => {
    const file = c.get("files");
    const requestId = c.get("requestId");

    if (!file || Array.isArray(file)) {
      return c.json({ error: "Single file expected" }, 400);
    }

    const hash = await calculateFileHash(file.arrayBuffer);

    return c.json({
      success: true,
      requestId,
      file: {
        name: file.name,
        type: file.type,
        size: formatFileSize(file.size),
        hash: hash.substring(0, 16), // First 16 chars of hash
      },
    });
  }
);

/**
 * EXAMPLE 6: Image Upload with Validation
 */
app.post(
  "/api/upload/avatar",
  validateImage({
    maxSize: 2 * 1024 * 1024, // 2MB
    allowedFormats: ["png", "jpeg", "webp"],
  }),
  async (c) => {
    const file = c.get("files");

    if (!file || Array.isArray(file)) {
      return c.json({ error: "Single image expected" }, 400);
    }

    return c.json({
      success: true,
      message: "Avatar uploaded successfully",
      image: {
        name: file.name,
        size: formatFileSize(file.size),
        type: file.type,
      },
    });
  }
);

/**
 * EXAMPLE 7: Multiple Files Upload
 */
app.post(
  "/api/upload/gallery",
  multipleFiles({
    max: 5,
    maxSize: 10 * 1024 * 1024, // 10MB per file
    allowedTypes: ["image/png", "image/jpeg", "image/webp"],
    fieldName: "photos",
  }),
  async (c) => {
    const files = c.get("files");

    if (!files || !Array.isArray(files)) {
      return c.json({ error: "Multiple files expected" }, 400);
    }

    const fileInfos = files.map((file) => ({
      name: file.name,
      size: formatFileSize(file.size),
      type: file.type,
    }));

    return c.json({
      success: true,
      message: `Uploaded ${files.length} images`,
      files: fileInfos,
    });
  }
);

/**
 * EXAMPLE 8: API Key Protected Endpoint
 */
const validApiKeys = new Set(["demo-key-1", "demo-key-2", "demo-key-3"]);

app.use("/api/protected/*", requireApiKey(validApiKeys));

app.get("/api/protected/data", (c) => {
  const apiKey = c.get("apiKey");
  const requestId = c.get("requestId");

  return c.json({
    success: true,
    message: "Access granted to protected resource",
    apiKey: apiKey?.substring(0, 8) + "...", // Partially hide the key
    requestId,
    data: {
      secret: "This is sensitive data",
      timestamp: new Date().toISOString(),
    },
  });
});

/**
 * EXAMPLE 9: Cached Static Content
 */
app.get(
  "/api/static/config",
  cacheControl({
    maxAge: 3600, // Cache for 1 hour
    public: true,
    immutable: false,
  }),
  (c) => {
    return c.json({
      version: "1.0.0",
      features: ["uploads", "auth", "caching"],
      note: "This response is cached for 1 hour",
    });
  }
);

/**
 * EXAMPLE 10: Combined Middleware Chain
 */
app.post(
  "/api/submit",
  rateLimiter({ windowMs: 60000, max: 5 }),
  requireApiKey(validApiKeys),
  uploadMiddleware({
    maxFileSize: 1 * 1024 * 1024, // 1MB
    fieldName: "attachment",
  }),
  async (c) => {
    const file = c.get("files");
    const requestId = c.get("requestId");

    return c.json({
      success: true,
      message: "Submission received",
      requestId,
      hasAttachment: !!file,
    });
  }
);

/**
 * Overview Route
 */
app.get("/", (c) => {
  const requestId = c.get("requestId");

  return c.json({
    module: "Middleware Usage Examples",
    description: "Examples using custom middleware from src/middleware/",
    requestId,
    routes: {
      "POST /api/upload/document": "Upload PDF, TXT, DOC files (max 5MB)",
      "POST /api/upload/avatar": "Upload avatar image (max 2MB, PNG/JPEG/WebP)",
      "POST /api/upload/gallery": "Upload multiple images (max 5 files)",
      "GET /api/protected/data": "API key protected (use X-API-Key header)",
      "GET /api/static/config": "Cached configuration (1 hour)",
      "POST /api/submit": "Rate limited + API key + file upload",
    },
    middleware: {
      uploads: "File upload validation and processing",
      utils: "Logger, CORS, rate limiting, security headers, etc.",
      types: "TypeScript definitions for the app",
    },
    testApiKeys: ["demo-key-1", "demo-key-2", "demo-key-3"],
    note: "All routes include request logging, request ID, and security headers",
  });
});

export const middlewareUsageRoutes = app;
