/**
 * Shared API Types
 *
 * This file contains common API-related types and interfaces used across the application.
 * These types ensure consistent API response handling and error management.
 */

// Base API response structure
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
  metadata?: ApiMetadata;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  field?: string; // For validation errors
  timestamp?: string;
}

export interface ApiMetadata {
  timestamp: string;
  requestId: string;
  version: string;
  processingTime?: number;
}

// Pagination types
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
  error?: ApiError;
}

// HTTP method types
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

// Request configuration
export interface RequestConfig {
  method: HttpMethod;
  url: string;
  data?: unknown;
  params?: Record<string, string | number | boolean>;
  headers?: Record<string, string>;
  timeout?: number;
  withCredentials?: boolean;
}

// Response types for different scenarios
export interface SuccessResponse<T> {
  success: true;
  data: T;
  metadata?: ApiMetadata;
}

export interface ErrorResponse {
  success: false;
  error: ApiError;
  metadata?: ApiMetadata;
}

// File upload types
export interface FileUploadRequest {
  file: File;
  uploadType: 'avatar' | 'document' | 'image';
  metadata?: Record<string, unknown>;
}

export interface FileUploadResponse {
  success: boolean;
  data?: {
    fileId: string;
    filename: string;
    fileSize: number;
    mimeType: string;
    url: string;
    thumbnail?: string;
  };
  error?: ApiError;
}

// Batch operation types
export interface BatchRequest<T> {
  operations: T[];
  options?: {
    continueOnError?: boolean;
    validateAll?: boolean;
  };
}

export interface BatchResponse<T> {
  success: boolean;
  results: Array<{
    success: boolean;
    data?: T;
    error?: ApiError;
    index: number;
  }>;
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
}

// Health check types
export interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  uptime: number;
  version: string;
  services: {
    database: ServiceStatus;
    redis: ServiceStatus;
    aiServices: ServiceStatus;
    fileStorage: ServiceStatus;
  };
}

export interface ServiceStatus {
  status: 'up' | 'down' | 'degraded';
  responseTime?: number;
  lastCheck: string;
  error?: string;
}

// Rate limiting types
export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number; // Unix timestamp
  retryAfter?: number; // Seconds to wait before retry
}

export interface RateLimitResponse {
  success: false;
  error: ApiError & {
    code: 'RATE_LIMIT_EXCEEDED';
    rateLimitInfo: RateLimitInfo;
  };
}

// WebSocket types
export interface WebSocketMessage<T = unknown> {
  type: string;
  data: T;
  id: string;
  timestamp: string;
}

export interface WebSocketError {
  type: 'error';
  error: ApiError;
  id: string;
  timestamp: string;
}

// API client configuration
export interface ApiClientConfig {
  baseURL: string;
  timeout: number;
  retries: number;
  retryDelay: number;
  headers: Record<string, string>;
  withCredentials: boolean;
}

// Common error codes
export enum ApiErrorCode {
  // Authentication & Authorization
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  INVALID_TOKEN = 'INVALID_TOKEN',

  // Validation
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_INPUT = 'INVALID_INPUT',
  MISSING_FIELD = 'MISSING_FIELD',

  // Resources
  NOT_FOUND = 'NOT_FOUND',
  RESOURCE_EXISTS = 'RESOURCE_EXISTS',
  RESOURCE_CONFLICT = 'RESOURCE_CONFLICT',

  // Server errors
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  DATABASE_ERROR = 'DATABASE_ERROR',

  // Rate limiting
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',

  // AI specific
  AI_SERVICE_ERROR = 'AI_SERVICE_ERROR',
  MODEL_UNAVAILABLE = 'MODEL_UNAVAILABLE',
  TOKEN_LIMIT_EXCEEDED = 'TOKEN_LIMIT_EXCEEDED',

  // File handling
  FILE_TOO_LARGE = 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE = 'INVALID_FILE_TYPE',
  UPLOAD_FAILED = 'UPLOAD_FAILED',
}

// HTTP status codes
export enum HttpStatus {
  OK = 200,
  CREATED = 201,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER_ERROR = 500,
  SERVICE_UNAVAILABLE = 503,
}

// API endpoint types
export interface ApiEndpoint {
  path: string;
  method: HttpMethod;
  authenticated: boolean;
  rateLimit?: {
    requests: number;
    window: number; // seconds
  };
}

// Query builder types
export interface QueryFilter {
  field: string;
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'nin' | 'like' | 'exists';
  value: unknown;
}

export interface QueryOptions {
  filters?: QueryFilter[];
  sort?: Array<{
    field: string;
    order: 'asc' | 'desc';
  }>;
  pagination?: PaginationParams;
  include?: string[];
  exclude?: string[];
}

// Cache types
export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  tags?: string[];
  version?: string;
}

export interface CachedResponse<T> {
  data: T;
  cached: boolean;
  cacheKey: string;
  expiresAt?: string;
  createdAt: string;
}