/**
 * VALIDATION EXAMPLES WITH ZOD
 * 
 * WHAT IS VALIDATION?
 * Validation ensures the data you receive is correct and safe.
 * Think of it as a bouncer at a club - only the right data gets in!
 * 
 * WHY ZOD?
 * Zod is a TypeScript-first validation library that:
 * - Validates data at runtime
 * - Provides automatic TypeScript types
 * - Has great error messages
 */

import { Hono } from "hono";
import { z } from "zod";

export const validationRoutes = new Hono();

/**
 * 1. BASIC ZOD SCHEMA
 * 
 * A schema defines what valid data looks like
 */

// Define a schema for creating a user
const createUserSchema = z.object({
  name: z.string().min(2).max(50), // Name must be 2-50 characters
  email: z.string().email(), // Must be valid email
  age: z.number().min(18).max(120), // Age between 18-120
});

/**
 * 2. MANUAL VALIDATION (Basic Example)
 * 
 * This shows how to validate manually with Zod
 */
validationRoutes.post("/user", async (c) => {
  const body = await c.req.json();

  // Validate using safeParse (doesn't throw errors)
  const result = createUserSchema.safeParse(body);

  if (!result.success) {
    // Validation failed - return errors
    return c.json(
      {
        error: "Validation failed",
        issues: result.error.issues.map((issue: any) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      400
    );
  }

  // Validation succeeded - data is safe to use
  return c.json(
    {
      message: "User created successfully!",
      user: result.data,
      note: "This data was validated by Zod",
    },
    201
  );
});

/**
 * 3. VALIDATING QUERY PARAMETERS
 */
const searchSchema = z.object({
  q: z.string().min(1), // Search query (required)
  limit: z.string().regex(/^\d+$/).optional(), // Numbers only, optional
  page: z.string().regex(/^\d+$/).optional(),
});

validationRoutes.get("/search", (c) => {
  const query = c.req.query();

  const result = searchSchema.safeParse(query);

  if (!result.success) {
    return c.json(
      {
        error: "Invalid query parameters",
        issues: result.error.issues,
      },
      400
    );
  }

  const { q, limit, page } = result.data;

  return c.json({
    message: "Valid search query",
    query: q,
    limit: limit ? parseInt(limit) : 10,
    page: page ? parseInt(page) : 1,
    example: "Try: /validation/search?q=hono&limit=5&page=2",
  });
});

/**
 * 4. VALIDATING PATH PARAMETERS
 */
const userIdSchema = z.object({
  id: z.string().regex(/^\d+$/, "ID must be a number"),
});

validationRoutes.get("/user/:id", (c) => {
  const params = c.req.param();

  const result = userIdSchema.safeParse(params);

  if (!result.success) {
    return c.json(
      {
        error: "Invalid user ID",
        issues: result.error.issues,
      },
      400
    );
  }

  return c.json({
    message: "Valid user ID",
    userId: parseInt(result.data.id),
  });
});

/**
 * 5. COMPLEX NESTED VALIDATION
 */
const createPostSchema = z.object({
  title: z.string().min(5).max(100),
  content: z.string().min(10),
  tags: z.array(z.string()).min(1).max(5), // Array of 1-5 tags
  metadata: z.object({
    category: z.enum(["tech", "lifestyle", "news"]),
    featured: z.boolean(),
    publishDate: z.string().datetime(), // ISO 8601 datetime
  }),
  author: z.object({
    name: z.string(),
    email: z.string().email(),
  }),
});

validationRoutes.post("/post", async (c) => {
  const body = await c.req.json();

  const result = createPostSchema.safeParse(body);

  if (!result.success) {
    return c.json(
      {
        error: "Invalid post data",
        issues: result.error.issues.map((issue: any) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      400
    );
  }

  return c.json(
    {
      message: "Post created with complex validation!",
      post: result.data,
    },
    201
  );
});

/**
 * 6. OPTIONAL FIELDS
 */
const updateUserSchema = z.object({
  name: z.string().min(2).max(50).optional(),
  email: z.string().email().optional(),
  age: z.number().min(18).max(120).optional(),
  bio: z.string().max(500).optional(),
});

validationRoutes.patch("/user/:id", async (c) => {
  const body = await c.req.json();

  const result = updateUserSchema.safeParse(body);

  if (!result.success) {
    return c.json({ error: "Validation failed", issues: result.error.issues }, 400);
  }

  return c.json({
    message: "User updated (partial update)",
    updates: result.data,
    note: "All fields are optional for PATCH requests",
  });
});

/**
 * 7. DEFAULT VALUES
 */
const configSchema = z.object({
  theme: z.string().default("light"),
  language: z.string().default("en"),
  notifications: z.boolean().default(true),
  itemsPerPage: z.number().default(10),
});

validationRoutes.post("/config", async (c) => {
  const body = await c.req.json();

  // parse() instead of safeParse() will use defaults
  const result = configSchema.safeParse(body);

  if (!result.success) {
    return c.json({ error: "Validation failed", issues: result.error.issues }, 400);
  }

  return c.json({
    message: "Config saved with defaults",
    config: result.data,
    note: "Missing fields were filled with default values",
  });
});

/**
 * 8. CUSTOM ERROR MESSAGES
 */
const loginSchema = z.object({
  email: z.string().email({ message: "Please provide a valid email address" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" })
    .regex(/[A-Z]/, { message: "Password must contain uppercase letter" })
    .regex(/[a-z]/, { message: "Password must contain lowercase letter" })
    .regex(/[0-9]/, { message: "Password must contain a number" }),
});

validationRoutes.post("/login", async (c) => {
  const body = await c.req.json();

  const result = loginSchema.safeParse(body);

  if (!result.success) {
    return c.json(
      {
        error: "Invalid login credentials",
        issues: result.error.issues.map((issue: any) => ({
          field: issue.path[0],
          message: issue.message,
        })),
      },
      400
    );
  }

  return c.json({
    message: "Login credentials validated",
    email: result.data.email,
    note: "Password validation includes custom error messages",
  });
});

/**
 * 9. TRANSFORMING DATA
 */
const transformSchema = z.object({
  name: z.string().transform((val: string) => val.trim().toLowerCase()),
  price: z.string().transform((val: string) => parseFloat(val)),
  createdAt: z.string().transform((val: string) => new Date(val)),
});

validationRoutes.post("/transform", async (c) => {
  const body = await c.req.json();

  const result = transformSchema.safeParse(body);

  if (!result.success) {
    return c.json({ error: "Validation failed", issues: result.error.issues }, 400);
  }

  return c.json({
    message: "Data was transformed during validation",
    transformed: result.data,
    note: "name was trimmed and lowercased, price converted to number, date to Date object",
  });
});

/**
 * 10. REFINING WITH CUSTOM LOGIC
 */
const passwordSchema = z
  .object({
    password: z.string().min(8),
    confirmPassword: z.string(),
  })
  .refine((data: any) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"], // Error will be attached to this field
  });

validationRoutes.post("/register", async (c) => {
  const body = await c.req.json();

  const result = passwordSchema.safeParse(body);

  if (!result.success) {
    return c.json(
      {
        error: "Validation failed",
        issues: result.error.issues.map((issue: any) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      400
    );
  }

  return c.json({
    message: "Passwords match and are valid!",
    note: "The refine() method added custom validation logic",
  });
});

/**
 * 11. UNION TYPES (OR validation)
 */
const contactSchema = z.object({
  contact: z.union([
    z.string().email(), // Either email
    z.string().regex(/^\+?[1-9]\d{1,14}$/), // OR phone number
  ]),
});

validationRoutes.post("/contact", async (c) => {
  const body = await c.req.json();

  const result = contactSchema.safeParse(body);

  if (!result.success) {
    return c.json(
      {
        error: "Validation failed",
        message: "Contact must be either a valid email or phone number",
        issues: result.error.issues,
      },
      400
    );
  }

  return c.json({
    message: "Valid contact information",
    contact: result.data.contact,
    note: "Contact can be either email or phone number",
  });
});

/**
 * 12. DISCRIMINATED UNIONS (Different shapes)
 */
const paymentSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("card"),
    cardNumber: z.string().length(16),
    cvv: z.string().length(3),
  }),
  z.object({
    type: z.literal("paypal"),
    email: z.string().email(),
  }),
  z.object({
    type: z.literal("crypto"),
    walletAddress: z.string().min(20),
  }),
]);

validationRoutes.post("/payment", async (c) => {
  const body = await c.req.json();

  const result = paymentSchema.safeParse(body);

  if (!result.success) {
    return c.json(
      {
        error: "Invalid payment data",
        issues: result.error.issues.map((issue: any) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      400
    );
  }

  return c.json({
    message: "Payment method validated",
    paymentType: result.data.type,
    details: result.data,
    note: "Different payment types require different fields",
  });
});

/**
 * 13. PARSING VS SAFE PARSING
 */
validationRoutes.post("/parse-example", async (c) => {
  const body = await c.req.json();

  try {
    // parse() throws an error if validation fails
    const validData = createUserSchema.parse(body);

    return c.json({
      message: "Validation succeeded using parse()",
      data: validData,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json(
        {
          error: "Validation failed",
          issues: error.issues,
        },
        400
      );
    }

    throw error as Error; // Re-throw if it's not a validation error
  }
});

/**
 * 14. ARRAY VALIDATION
 */
const bulkUserSchema = z.array(createUserSchema).min(1).max(100);

validationRoutes.post("/users/bulk", async (c) => {
  const body = await c.req.json();

  const result = bulkUserSchema.safeParse(body);

  if (!result.success) {
    return c.json(
      {
        error: "Invalid bulk user data",
        issues: result.error.issues,
      },
      400
    );
  }

  return c.json({
    message: `Successfully validated ${result.data.length} users`,
    users: result.data,
  }, 201);
});

/**
 * OVERVIEW
 */
validationRoutes.get("/", (c) => {
  return c.json({
    module: "Validation with Zod",
    description: "Learn how to validate data safely and effectively",
    concepts: {
      "Why validate?": "Ensure data is correct before processing",
      "Zod benefits": [
        "Type-safe validation",
        "Great error messages",
        "Data transformation",
        "Works with TypeScript",
      ],
    },
    routes: {
      "POST /user": "Basic user validation",
      "GET /search": "Query parameter validation",
      "GET /user/:id": "Path parameter validation",
      "POST /post": "Complex nested validation",
      "PATCH /user/:id": "Optional fields validation",
      "POST /config": "Default values",
      "POST /login": "Custom error messages",
      "POST /transform": "Transform data during validation",
      "POST /register": "Custom refine logic (password match)",
      "POST /contact": "Union types (email OR phone)",
      "POST /payment": "Discriminated unions (different shapes)",
      "POST /parse-example": "Using parse() instead of safeParse()",
      "POST /users/bulk": "Validate arrays of data",
    },
    exampleRequests: {
      "POST /validation/user": {
        body: {
          name: "John Doe",
          email: "john@example.com",
          age: 25,
        },
      },
      "POST /validation/post": {
        body: {
          title: "My First Post",
          content: "This is the content of my post",
          tags: ["tech", "javascript"],
          metadata: {
            category: "tech",
            featured: true,
            publishDate: new Date().toISOString(),
          },
          author: {
            name: "John",
            email: "john@example.com",
          },
        },
      },
      "POST /validation/payment (card)": {
        body: {
          type: "card",
          cardNumber: "1234567890123456",
          cvv: "123",
        },
      },
      "POST /validation/payment (paypal)": {
        body: {
          type: "paypal",
          email: "user@example.com",
        },
      },
    },
  });
});
