# Hono + Bun + TypeScript Comprehensive Boilerplate

> A complete learning resource covering **every** Hono capability, from basics to advanced patterns.

This is not just another boilerplate - it's a **complete educational project** designed to teach you Hono and API development from the ground up, with extensive comments and real-world examples.

---

## Table of Contents

- [What is Hono?](#what-is-hono)
- [Mental Model](#mental-model)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Learning Path](#learning-path)
- [Topics Covered](#topics-covered)
- [API Reference](#api-reference)
- [Best Practices](#best-practices)

---

## What is Hono?

**Hono** (Japanese for "flame") is an ultrafast, lightweight web framework for building APIs. It's:

- **Fast**: Built for performance from the ground up
- **Lightweight**: Small bundle size, no dependencies
- **Edge-ready**: Works on Cloudflare Workers, Deno, Bun, Node.js
- **Type-safe**: First-class TypeScript support
- **Simple**: Easy to learn, intuitive API

Think of Hono as Express.js, but faster, smaller, and designed for modern runtimes.

---

## Mental Model

### The Request Pipeline

Understanding how requests flow through Hono is key to mastering it:

```
Incoming Request
      ↓
┌──────────────────────┐
│  Global Middleware   │  ← Logging, Security, etc.
└──────────────────────┘
      ↓
┌──────────────────────┐
│  Route Matching      │  ← Find the right handler
└──────────────────────┘
      ↓
┌──────────────────────┐
│  Route Middleware    │  ← Auth, Validation, etc.
└──────────────────────┘
      ↓
┌──────────────────────┐
│  Route Handler       │  ← Your business logic
└──────────────────────┘
      ↓
┌──────────────────────┐
│  Response            │  ← JSON, HTML, Redirect, etc.
└──────────────────────┘
      ↓
Outgoing Response
```

### Key Concepts

1. **Context (c)**: The heart of Hono - contains everything about the request and response
2. **Middleware**: Functions that run before your handlers (like security gates)
3. **Handlers**: Your business logic that processes requests
4. **Routing**: Mapping URLs to handlers
5. **Validation**: Ensuring data is correct before processing

---

## Project Structure

```
hono.deno/
├── main.ts                      # Entry point - server configuration
├── package.json                 # Bun scripts & dependencies
├── tsconfig.json                # TypeScript configuration
├── bun.lock                     # Dependency lockfile
├── README.md                    # This file
├── src/
│   ├── routes/                  # Route modules (organized by feature)
│   │   ├── basic.ts            # Basic routing (GET, POST, params, etc.)
│   │   ├── middleware-examples.ts  # Middleware patterns
│   │   ├── request-response.ts # Request/response handling
│   │   ├── validation.ts       # Zod validation examples
│   │   ├── error-handling.ts   # Error handling strategies
│   │   ├── auth.ts             # Authentication & authorization
│   │   ├── file-handling.ts    # File uploads & downloads
│   │   ├── context-examples.ts # Context object usage
│   │   └── advanced.ts         # Advanced patterns
│   ├── middleware/             # Custom middleware (add your own)
│   ├── utils/                  # Utility functions
│   └── types/                  # TypeScript type definitions
└── uploads/                    # File upload directory
```

---

## Quick Start

### Prerequisites

- [Bun](https://bun.sh/) installed (v1.1+)
- Basic understanding of HTTP and APIs
- Basic TypeScript/JavaScript knowledge

### Installation & Running

```bash
# Clone or download this project
cd hono.deno

# Install dependencies
bun install

# Run in development mode (auto-reload on changes)
bun run dev

# Or run in production mode
bun run start

# Server starts on http://localhost:8000
```

### Your First Request

Open your browser or use curl:

```bash
# Get the API overview
curl http://localhost:8000

# Try a simple route
curl http://localhost:8000/basic/hello

# Try a route with parameters
curl http://localhost:8000/basic/user/john
```

---

## Learning Path

This boilerplate is designed to be learned in order. Follow this path:

### 1. **Start Here** - Understanding Hono Basics
- Read `main.ts` - See how the server is set up
- Explore `/basic/*` routes - Learn routing fundamentals
- Visit http://localhost:8000 in your browser

### 2. **Core Concepts** - Request/Response
- Study `/request-response/*` - Learn how HTTP works in Hono
- Practice reading headers, query params, and bodies
- Understand different response types (JSON, HTML, text)

### 3. **Middleware** - The Power of Preprocessing
- Explore `/middleware/*` - See middleware in action
- Learn about authentication, logging, and custom middleware
- Understand middleware execution order

### 4. **Validation** - Keep Your Data Clean
- Work through `/validation/*` - Master Zod validation
- Learn schema definition and error handling
- Practice validating different data types

### 5. **Error Handling** - Build Robust APIs
- Study `/errors/*` - Learn error patterns
- Understand different HTTP status codes
- Practice graceful error recovery

### 6. **Security** - Protect Your API
- Explore `/auth/*` - Authentication & authorization
- Learn CORS, Basic Auth, Bearer tokens
- Understand role-based access control

### 7. **Files** - Handle Uploads & Downloads
- Work through `/files/*` - File handling patterns
- Learn multipart form data
- Practice streaming responses

### 8. **Advanced** - Production Patterns
- Study `/advanced/*` - Real-world techniques
- Learn caching, pagination, versioning
- Understand batching and webhooks

---

## Topics Covered

This boilerplate covers **EVERYTHING** you need to know about Hono:

### Routing
- ✅ Basic routes (GET, POST, PUT, DELETE, PATCH)
- ✅ Dynamic routes with parameters
- ✅ Query parameters
- ✅ Wildcard routes
- ✅ Route grouping
- ✅ Regex routes
- ✅ Nested routes
- ✅ Route prefixes

### Request Handling
- ✅ Reading headers
- ✅ Reading JSON body
- ✅ Reading form data
- ✅ Reading query parameters
- ✅ Reading path parameters
- ✅ File uploads
- ✅ Streaming requests

### Response Handling
- ✅ JSON responses
- ✅ HTML responses
- ✅ Text responses
- ✅ Redirects
- ✅ Custom headers
- ✅ Custom status codes
- ✅ Cookies
- ✅ Streaming responses
- ✅ File downloads

### Middleware
- ✅ Built-in middleware (CORS, Logger, etc.)
- ✅ Custom middleware
- ✅ Route-specific middleware
- ✅ Global middleware
- ✅ Error handling middleware
- ✅ Authentication middleware
- ✅ Rate limiting
- ✅ Compression
- ✅ Caching (ETag)

### Validation
- ✅ Zod integration
- ✅ Request body validation
- ✅ Query parameter validation
- ✅ Path parameter validation
- ✅ Custom validation rules
- ✅ Transformation
- ✅ Error messages

### Error Handling
- ✅ Try-catch patterns
- ✅ HTTP exceptions
- ✅ Custom error classes
- ✅ Error logging
- ✅ Graceful error responses
- ✅ Status codes

### Authentication & Security
- ✅ CORS configuration
- ✅ Basic Authentication
- ✅ Bearer tokens
- ✅ JWT (simplified example)
- ✅ API keys
- ✅ Session-based auth
- ✅ Role-based access control (RBAC)
- ✅ Secure headers

### Advanced
- ✅ API versioning
- ✅ Pagination
- ✅ Caching strategies
- ✅ Request batching
- ✅ Webhooks
- ✅ Health checks
- ✅ Graceful shutdown
- ✅ Environment variables

---

## API Reference

Once the server is running, visit these endpoints:

### Documentation Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /` | API overview with all routes |
| `GET /basic/` | Basic routing examples overview |
| `GET /middleware/` | Middleware examples overview |
| `GET /request-response/` | Request/response handling overview |
| `GET /validation/` | Validation examples overview |
| `GET /errors/` | Error handling examples overview |
| `GET /auth/` | Authentication examples overview |
| `GET /files/` | File handling examples overview |
| `GET /context/` | Context usage examples overview |
| `GET /advanced/` | Advanced patterns overview |

### Example Routes to Try

```bash
# Basic routing
curl http://localhost:8000/basic/hello
curl http://localhost:8000/basic/user/alice
curl http://localhost:8000/basic/search?q=hono&limit=10

# Validation (requires POST)
curl -X POST http://localhost:8000/validation/user \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","age":25}'

# Authentication
curl http://localhost:8000/auth/bearer/protected \
  -H "Authorization: Bearer my-secret-token-12345"

# Error handling
curl http://localhost:8000/errors/user/0  # Triggers 404 error
```

---

## Best Practices

### Code Organization

1. **Separate routes by feature** - Each route file handles one domain
2. **Use middleware for cross-cutting concerns** - Auth, logging, etc.
3. **Validate all inputs** - Never trust user data
4. **Handle errors gracefully** - Always provide useful error messages

### Security

1. **Use HTTPS in production** - Never send sensitive data over HTTP
2. **Validate and sanitize inputs** - Prevent injection attacks
3. **Use environment variables** - Never hardcode secrets
4. **Implement rate limiting** - Prevent abuse
5. **Set security headers** - Use the `secureHeaders` middleware

### Performance

1. **Use caching** - Reduce database queries
2. **Implement pagination** - Don't return huge datasets
3. **Use compression** - Reduce bandwidth
4. **Stream large responses** - Don't load everything in memory

### Development

1. **Use TypeScript** - Catch errors before runtime
2. **Add comments** - Explain the "why", not the "what"
3. **Write meaningful error messages** - Help users fix problems
4. **Log appropriately** - Debug in development, minimal in production
5. **Test your endpoints** - Use tools like curl, Postman, or Thunder Client

---

## Environment Variables

Set these before starting the server:

```bash
# Set environment
export NODE_ENV=production  # or development

# Set port
export PORT=3000

# Set API keys (example)
export DATABASE_URL=your_database_url
export JWT_SECRET=your_secret_key

# Then start
bun run start
```

---

## Testing Examples

### Using curl

```bash
# GET request
curl http://localhost:8000/basic/hello

# POST request with JSON
curl -X POST http://localhost:8000/validation/user \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","age":30}'

# With authentication
curl http://localhost:8000/auth/bearer/protected \
  -H "Authorization: Bearer my-secret-token-12345"

# File upload
curl -X POST http://localhost:8000/files/upload \
  -F "file=@./path/to/file.txt"
```

### Using fetch

```typescript
// Simple GET
const response = await fetch("http://localhost:8000/basic/hello");
const data = await response.json();
console.log(data);

// POST with JSON
const response = await fetch("http://localhost:8000/validation/user", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: "Bob",
    email: "bob@example.com",
    age: 25,
  }),
});
```

---

## Next Steps

After going through this boilerplate:

1. **Build your own API** - Apply what you've learned
2. **Add a database** - Try Bun's built-in SQLite, PostgreSQL, or MongoDB
3. **Deploy to production** - Use a Bun-compatible host, Cloudflare Workers, or AWS
4. **Add tests** - Use Bun's built-in test runner
5. **Add OpenAPI/Swagger** - Document your API
6. **Implement real authentication** - Use OAuth, JWT properly
7. **Add WebSockets** - Real-time communication

---

## Resources

- [Hono Documentation](https://hono.dev/)
- [Bun Documentation](https://bun.sh/docs)
- [Zod Documentation](https://zod.dev/)
- [HTTP Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [REST API Best Practices](https://restfulapi.net/)

---

## Contributing

This is a learning resource! Feel free to:
- Add more examples
- Improve documentation
- Fix bugs
- Suggest new topics

---

## License

MIT - Use this however you want! Learn, build, and share.

---

## Happy Learning!

Remember:
- **Read the comments** - They explain the "why"
- **Experiment** - Change things and see what happens
- **Build something** - Apply what you learn
- **Have fun** - API development is powerful and rewarding!

Questions? Check the code comments - they're extensive!
