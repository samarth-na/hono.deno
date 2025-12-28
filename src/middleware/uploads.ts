/**
 * FILE UPLOAD MIDDLEWARE
 * 
 * Reusable middleware for handling file uploads with validation
 */

import type { Context, Next } from "hono";

/**
 * File Upload Configuration
 */
export interface UploadConfig {
  maxFileSize?: number; // in bytes, default 10MB
  allowedTypes?: string[]; // MIME types, e.g., ['image/png', 'image/jpeg']
  maxFiles?: number; // Maximum number of files, default 1
  fieldName?: string; // Form field name, default 'file'
}

/**
 * File Information
 */
export interface FileInfo {
  name: string;
  type: string;
  size: number;
  lastModified: number;
  arrayBuffer: ArrayBuffer;
}

/**
 * Upload Middleware Factory
 * 
 * Creates middleware that validates and parses file uploads
 * 
 * @example
 * ```ts
 * app.post('/upload', uploadMiddleware({
 *   maxFileSize: 5 * 1024 * 1024, // 5MB
 *   allowedTypes: ['image/png', 'image/jpeg']
 * }), async (c) => {
 *   const files = c.get('files'); // Get uploaded files
 *   return c.json({ success: true, files });
 * });
 * ```
 */
export function uploadMiddleware(config: UploadConfig = {}) {
  const {
    maxFileSize = 10 * 1024 * 1024, // 10MB default
    allowedTypes = [],
    maxFiles = 1,
    fieldName = "file",
  } = config;

  return async (c: Context, next: Next) => {
    try {
      const formData = await c.req.formData();
      const fieldValue = maxFiles === 1
        ? formData.get(fieldName)
        : formData.getAll(fieldName);

      // Check if files exist
      if (!fieldValue || (Array.isArray(fieldValue) && fieldValue.length === 0)) {
        return c.json(
          {
            error: "No file uploaded",
            field: fieldName,
          },
          400
        );
      }

      const files = Array.isArray(fieldValue) ? fieldValue : [fieldValue];

      // Validate number of files
      if (files.length > maxFiles) {
        return c.json(
          {
            error: "Too many files",
            max: maxFiles,
            received: files.length,
          },
          400
        );
      }

      // Validate and process files
      const processedFiles: FileInfo[] = [];

      for (const file of files) {
        if (!(file instanceof File)) {
          return c.json(
            {
              error: "Invalid file",
              field: fieldName,
            },
            400
          );
        }

        // Validate file size
        if (file.size > maxFileSize) {
          return c.json(
            {
              error: "File too large",
              file: file.name,
              maxSize: maxFileSize,
              actualSize: file.size,
            },
            400
          );
        }

        // Validate file type
        if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
          return c.json(
            {
              error: "Invalid file type",
              file: file.name,
              allowedTypes,
              actualType: file.type,
            },
            400
          );
        }

        // Process file
        processedFiles.push({
          name: file.name,
          type: file.type,
          size: file.size,
          lastModified: file.lastModified,
          arrayBuffer: await file.arrayBuffer(),
        });
      }

      // Store files in context for route handler
      c.set("files", maxFiles === 1 ? processedFiles[0] : processedFiles);

      await next();
    } catch (error) {
      console.error("Upload middleware error:", error);
      return c.json(
        {
          error: "Failed to process upload",
          message: error instanceof Error ? error.message : "Unknown error",
        },
        500
      );
    }
  };
}

/**
 * Validate Image Middleware
 * 
 * Specialized middleware for image uploads
 * 
 * @example
 * ```ts
 * app.post('/avatar', validateImage({ maxSize: 2 * 1024 * 1024 }), handler);
 * ```
 */
export function validateImage(options: {
  maxSize?: number;
  allowedFormats?: ("png" | "jpeg" | "jpg" | "gif" | "webp")[];
} = {}) {
  const {
    maxSize = 5 * 1024 * 1024, // 5MB
    allowedFormats = ["png", "jpeg", "jpg", "gif", "webp"],
  } = options;

  const allowedTypes = allowedFormats.map((format) => {
    if (format === "jpg") return "image/jpeg";
    return `image/${format}`;
  });

  return uploadMiddleware({
    maxFileSize: maxSize,
    allowedTypes,
    fieldName: "image",
  });
}

/**
 * Multiple Files Upload Middleware
 * 
 * Middleware for handling multiple file uploads
 * 
 * @example
 * ```ts
 * app.post('/gallery', multipleFiles({ max: 10 }), handler);
 * ```
 */
export function multipleFiles(options: {
  max?: number;
  maxSize?: number;
  allowedTypes?: string[];
  fieldName?: string;
} = {}) {
  const {
    max = 10,
    maxSize = 10 * 1024 * 1024,
    allowedTypes = [],
    fieldName = "files",
  } = options;

  return uploadMiddleware({
    maxFiles: max,
    maxFileSize: maxSize,
    allowedTypes,
    fieldName,
  });
}

/**
 * Helper: Calculate file hash (SHA-256)
 * 
 * @example
 * ```ts
 * const hash = await calculateFileHash(fileBuffer);
 * ```
 */
export async function calculateFileHash(arrayBuffer: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Helper: Format file size for display
 * 
 * @example
 * ```ts
 * formatFileSize(1024) // "1 KB"
 * formatFileSize(1048576) // "1 MB"
 * ```
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}
