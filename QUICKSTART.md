# Quick Start Guide

## Get Started in 30 Seconds

```bash
# 1. Install dependencies (first time only)
bun install

# 2. Start the server
bun run dev

# 3. Open your browser
# Visit: http://localhost:8000
```

## First Steps

### 1. See the API Overview
```bash
curl http://localhost:8000
```

### 2. Try a Simple Route
```bash
curl http://localhost:8000/basic/hello
```

### 3. Try a Dynamic Route
```bash
curl http://localhost:8000/basic/user/YourName
```

### 4. POST Some Data
```bash
curl -X POST http://localhost:8000/basic/create-user \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com"}'
```

## Learning Path

Work through the modules in this order:

1. **Basic** - `/basic/*` - Learn routing
2. **Request/Response** - `/request-response/*` - HTTP fundamentals  
3. **Middleware** - `/middleware/*` - Preprocessing requests
4. **Validation** - `/validation/*` - Keep data safe with Zod
5. **Errors** - `/errors/*` - Handle failures gracefully
6. **Auth** - `/auth/*` - Secure your API
7. **Files** - `/files/*` - Upload and download
8. **Advanced** - `/advanced/*` - Production patterns

## Testing Tools

### Browser
Just visit http://localhost:8000 in any browser!

### VS Code Extension
Install "Thunder Client" or "REST Client"

### Command Line
Use `curl` (comes with most systems)

## Common Commands

```bash
# Development mode (auto-reload)
bun run dev

# Production mode
bun run start

# Check types
bun run typecheck

# Check what's running on port 8000
lsof -i :8000  # Mac/Linux
netstat -ano | findstr :8000  # Windows
```

## Need Help?

1. Read the comments in the code
2. Check the README.md
3. Visit each module's overview endpoint
4. Experiment - break things and fix them!

---

Now go to http://localhost:8000 and start exploring!
