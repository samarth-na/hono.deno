/**
 * FILE HANDLING EXAMPLES
 * 
 * Learn how to work with file uploads, downloads, and streaming
 */

import { Hono } from "hono";

export const fileRoutes = new Hono();

/**
 * 1. FILE UPLOAD (Form Data)
 * 
 * Handling file uploads from HTML forms
 */
fileRoutes.post("/upload", async (c) => {
  const formData = await c.req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return c.json({ error: "No file uploaded" }, 400);
  }

  // Get file information
  const fileInfo = {
    name: file.name,
    type: file.type,
    size: file.size,
    lastModified: new Date(file.lastModified).toISOString(),
  };

  // In a real app, you'd save the file to disk or cloud storage
  // For demo purposes, we'll just show the file info
  const content = await file.text();

  return c.json({
    message: "File uploaded successfully!",
    file: fileInfo,
    preview: content.substring(0, 100), // First 100 characters
    note: "In production, save this to disk or cloud storage",
  });
});

/**
 * 2. MULTIPLE FILE UPLOAD
 */
fileRoutes.post("/upload/multiple", async (c) => {
  const formData = await c.req.formData();
  const files = formData.getAll("files") as File[];

  if (files.length === 0) {
    return c.json({ error: "No files uploaded" }, 400);
  }

  const fileInfos = files.map((file) => ({
    name: file.name,
    type: file.type,
    size: file.size,
  }));

  return c.json({
    message: `Uploaded ${files.length} files`,
    files: fileInfos,
  });
});

/**
 * 3. FILE DOWNLOAD
 * 
 * Serve a file for download
 */
fileRoutes.get("/download/sample", (_c) => {
  const content = "This is a sample text file!\nHello from Hono!";

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain",
      "Content-Disposition": 'attachment; filename="sample.txt"',
    },
  });
});

/**
 * 4. JSON FILE DOWNLOAD
 */
fileRoutes.get("/download/data.json", (_c) => {
  const data = {
    users: [
      { id: 1, name: "Alice" },
      { id: 2, name: "Bob" },
    ],
  };

  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="data.json"',
    },
  });
});

/**
 * 5. IMAGE RESPONSE
 */
fileRoutes.get("/image", (_c) => {
  // In a real app, you'd read from file system
  // For demo, we return info about how to serve images

  return _c.json({
    message: "Image serving example",
    note: "To serve real images, read the file and return with correct Content-Type",
    examples: [
      "image/png for PNG",
      "image/jpeg for JPEG",
      "image/gif for GIF",
    ],
  });
});

/**
 * 6. STREAMING FILE RESPONSE
 */
fileRoutes.get("/stream", (_c) => {
  // Create a readable stream
  const stream = new ReadableStream({
    start(controller) {
      let count = 0;
      const interval = setInterval(() => {
        count++;
        const chunk = `Chunk ${count}\n`;
        controller.enqueue(new TextEncoder().encode(chunk));

        if (count >= 10) {
          clearInterval(interval);
          controller.close();
        }
      }, 200);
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
 * 7. FILE METADATA
 */
fileRoutes.post("/metadata", async (c) => {
  const formData = await c.req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return c.json({ error: "No file provided" }, 400);
  }

  // Calculate hash (simplified)
  const arrayBuffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");

  return c.json({
    name: file.name,
    type: file.type,
    size: file.size,
    hash: hashHex,
    lastModified: new Date(file.lastModified).toISOString(),
  });
});

/**
 * OVERVIEW
 */
fileRoutes.get("/", (c) => {
  return c.json({
    module: "File Handling",
    description: "Learn how to work with file uploads and downloads",
    routes: {
      "POST /upload": "Upload a single file",
      "POST /upload/multiple": "Upload multiple files",
      "GET /download/sample": "Download a text file",
      "GET /download/data.json": "Download JSON file",
      "GET /image": "Image serving example",
      "GET /stream": "Streaming file response",
      "POST /metadata": "Get file metadata and hash",
    },
    tips: {
      upload: "Use FormData with 'file' field",
      multiple: "Use FormData with 'files' field (multiple files)",
      production: "In production, save files to disk or cloud storage (S3, etc.)",
    },
  });
});
