/**
 * TYPE DEFINITIONS
 * 
 * Shared types and interfaces for your Hono application
 */

/**
 * API Response Types
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  details?: unknown;
  requestId?: string;
}

/**
 * User Types
 */
export interface User {
  id: string;
  email: string;
  username: string;
  createdAt: Date;
  updatedAt: Date;
  role: UserRole;
}

export type UserRole = "admin" | "user" | "guest";

export interface UserCreateInput {
  email: string;
  username: string;
  password: string;
}

export interface UserUpdateInput {
  email?: string;
  username?: string;
  password?: string;
}

/**
 * Authentication Types
 */
export interface AuthToken {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: "Bearer";
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Database Types
 */
export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl?: boolean;
}

export interface QueryOptions {
  limit?: number;
  offset?: number;
  orderBy?: string;
  order?: "asc" | "desc";
}

/**
 * File Upload Types
 */
export interface UploadedFile {
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  path: string;
  url: string;
}

export interface FileValidation {
  maxSize: number;
  allowedMimeTypes: string[];
  allowedExtensions: string[];
}

/**
 * Environment Variables
 */
export interface Env {
  // Server
  PORT?: string;
  HOST?: string;
  NODE_ENV?: "development" | "production" | "test";

  // Database
  DATABASE_URL?: string;
  DB_HOST?: string;
  DB_PORT?: string;
  DB_NAME?: string;
  DB_USER?: string;
  DB_PASSWORD?: string;

  // Authentication
  JWT_SECRET?: string;
  JWT_EXPIRES_IN?: string;
  REFRESH_TOKEN_SECRET?: string;

  // API
  API_KEY?: string;
  API_URL?: string;

  // File Storage
  UPLOAD_DIR?: string;
  MAX_FILE_SIZE?: string;

  // External Services
  REDIS_URL?: string;
  AWS_ACCESS_KEY_ID?: string;
  AWS_SECRET_ACCESS_KEY?: string;
  AWS_REGION?: string;
  S3_BUCKET?: string;
}

/**
 * HTTP Request Types
 */
export interface RequestWithUser {
  user: User;
}

export interface QueryParams {
  [key: string]: string | string[] | undefined;
}

export interface RouteParams {
  [key: string]: string;
}

/**
 * Validation Types
 */
export interface ValidationError {
  field: string;
  message: string;
  value?: unknown;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

/**
 * Cache Types
 */
export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  key?: string;
  tags?: string[];
}

export interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  createdAt: number;
}

/**
 * Rate Limiting Types
 */
export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number; // Timestamp
}

export interface RateLimitConfig {
  windowMs: number;
  max: number;
  message?: string;
}

/**
 * Webhook Types
 */
export interface WebhookPayload<T = unknown> {
  event: string;
  timestamp: number;
  data: T;
  signature?: string;
}

export interface WebhookConfig {
  url: string;
  secret: string;
  events: string[];
}

/**
 * Task/Job Types
 */
export interface Task<T = unknown> {
  id: string;
  type: string;
  data: T;
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  error?: string;
}

export type TaskStatus = "pending" | "processing" | "completed" | "failed";

/**
 * Utility Types
 */

// Make all properties optional
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

// Make specific properties required
export type RequiredBy<T, K extends keyof T> = T & Required<Pick<T, K>>;

// Exclude specific properties
export type Without<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;

// Make properties readonly
export type ReadonlyBy<T, K extends keyof T> = Omit<T, K> & Readonly<Pick<T, K>>;

/**
 * Context Variables
 * 
 * Define types for values stored in Hono context
 */
export interface ContextVariables {
  user?: User;
  requestId?: string;
  apiKey?: string;
  files?: UploadedFile | UploadedFile[];
  session?: Session;
}

export interface Session {
  id: string;
  userId: string;
  data: Record<string, unknown>;
  expiresAt: Date;
}

/**
 * API Versioning
 */
export type ApiVersion = "v1" | "v2" | "v3";

export interface VersionedEndpoint {
  version: ApiVersion;
  path: string;
  deprecated?: boolean;
  deprecationDate?: Date;
}

/**
 * Health Check
 */
export interface HealthCheckResponse {
  status: "healthy" | "unhealthy" | "degraded";
  version: string;
  uptime: number;
  timestamp: number;
  checks: {
    database?: boolean;
    redis?: boolean;
    storage?: boolean;
  };
}
