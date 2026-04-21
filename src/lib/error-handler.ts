/**
 * PromptLab — Centralized Error Handling
 *
 * Provides a structured error hierarchy, consistent API response formatting,
 * and error logging infrastructure for all PromptLab modules.
 */

import { NextResponse } from "next/server";

// ─── Error Codes ────────────────────────────────────────────────────────────

export const ErrorCode = {
  /** AI provider API key is not configured */
  PROVIDER_NOT_CONFIGURED: "PROVIDER_NOT_CONFIGURED",
  /** Requested model not found on provider */
  MODEL_NOT_FOUND: "MODEL_NOT_FOUND",
  /** Rate limit exceeded on provider or platform */
  RATE_LIMITED: "RATE_LIMITED",
  /** Client sent invalid or malformed request */
  INVALID_REQUEST: "INVALID_REQUEST",
  /** Provider returned an error response */
  PROVIDER_ERROR: "PROVIDER_ERROR",
  /** Streaming/connection error */
  STREAM_ERROR: "STREAM_ERROR",
  /** Database operation failed */
  DATABASE_ERROR: "DATABASE_ERROR",
  /** Resource not found */
  NOT_FOUND: "NOT_FOUND",
  /** User not authenticated */
  UNAUTHORIZED: "UNAUTHORIZED",
  /** Catch-all for unexpected errors */
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ErrorCodeType = (typeof ErrorCode)[keyof typeof ErrorCode];

// ─── Status Code Mapping ────────────────────────────────────────────────────

const ERROR_STATUS_MAP: Record<ErrorCodeType, number> = {
  [ErrorCode.PROVIDER_NOT_CONFIGURED]: 400,
  [ErrorCode.MODEL_NOT_FOUND]: 404,
  [ErrorCode.RATE_LIMITED]: 429,
  [ErrorCode.INVALID_REQUEST]: 400,
  [ErrorCode.PROVIDER_ERROR]: 502,
  [ErrorCode.STREAM_ERROR]: 500,
  [ErrorCode.DATABASE_ERROR]: 500,
  [ErrorCode.NOT_FOUND]: 404,
  [ErrorCode.UNAUTHORIZED]: 401,
  [ErrorCode.INTERNAL_ERROR]: 500,
};

// ─── Human-Readable Messages ────────────────────────────────────────────────

const ERROR_MESSAGES: Record<ErrorCodeType, string> = {
  [ErrorCode.PROVIDER_NOT_CONFIGURED]:
    "The selected provider is not configured. Please check your API key settings.",
  [ErrorCode.MODEL_NOT_FOUND]:
    "The requested model was not found on this provider.",
  [ErrorCode.RATE_LIMITED]:
    "Too many requests. Please wait a moment and try again.",
  [ErrorCode.INVALID_REQUEST]:
    "The request was invalid. Please check your input and try again.",
  [ErrorCode.PROVIDER_ERROR]:
    "The AI provider returned an error. Please try again later.",
  [ErrorCode.STREAM_ERROR]:
    "A streaming error occurred. The connection may have been interrupted.",
  [ErrorCode.DATABASE_ERROR]:
    "A database error occurred. Please try again.",
  [ErrorCode.NOT_FOUND]:
    "The requested resource was not found.",
  [ErrorCode.UNAUTHORIZED]:
    "You are not authorized to perform this action.",
  [ErrorCode.INTERNAL_ERROR]:
    "An unexpected error occurred. Our team has been notified.",
};

// ─── AppError Class ─────────────────────────────────────────────────────────

export class AppError extends Error {
  /** Machine-readable error code */
  readonly code: ErrorCodeType;

  /** HTTP status code (auto-derived from error code) */
  readonly statusCode: number;

  /** Additional context about the error */
  readonly details: Record<string, unknown>;

  /** Timestamp when the error was created */
  readonly timestamp: string;

  /** Original error that caused this error, if any */
  readonly cause?: Error;

  constructor(
    code: ErrorCodeType,
    message?: string,
    details: Record<string, unknown> = {},
    cause?: Error
  ) {
    const userMessage = message || ERROR_MESSAGES[code] || "An error occurred.";
    super(userMessage);

    this.name = "AppError";
    this.code = code;
    this.statusCode = ERROR_STATUS_MAP[code] || 500;
    this.details = details;
    this.timestamp = new Date().toISOString();
    this.cause = cause;

    // Maintain proper stack trace in V8 environments
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  /** Create an AppError from an unknown thrown value */
  static fromUnknown(error: unknown): AppError {
    if (error instanceof AppError) {
      return error;
    }

    if (error instanceof Error) {
      // Map common error types to AppError codes
      const name = error.name.toLowerCase();
      if (name.includes("timeout") || name.includes("abort")) {
        return new AppError(
          ErrorCode.STREAM_ERROR,
          "The request timed out.",
          { originalMessage: error.message },
          error
        );
      }
      if (name.includes("network") || name.includes("fetch")) {
        return new AppError(
          ErrorCode.PROVIDER_ERROR,
          "A network error occurred.",
          { originalMessage: error.message },
          error
        );
      }

      return new AppError(
        ErrorCode.INTERNAL_ERROR,
        error.message,
        { originalMessage: error.message, errorName: error.name },
        error
      );
    }

    // Handle non-Error values (strings, numbers, etc.)
    const message =
      typeof error === "string" ? error : "An unknown error occurred.";
    return new AppError(ErrorCode.INTERNAL_ERROR, message, {
      rawError: error,
    });
  }

  /** Serialize to a plain object (safe for JSON response) */
  toJSON(): ApiErrorResponse {
    return {
      success: false,
      error: {
        code: this.code,
        message: this.message,
        details: Object.keys(this.details).length > 0 ? this.details : undefined,
        timestamp: this.timestamp,
      },
    };
  }
}

// ─── API Response Types ─────────────────────────────────────────────────────

export interface ApiErrorResponse {
  success: false;
  error: {
    code: ErrorCodeType;
    message: string;
    details?: Record<string, unknown>;
    timestamp: string;
  };
}

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  data: T;
  message?: string;
  timestamp: string;
}

export type ApiResponse<T = unknown> = ApiSuccessResponse<T> | ApiErrorResponse;

// ─── Response Handlers ──────────────────────────────────────────────────────

/**
 * Handle errors in API route handlers.
 * Converts any error type into a consistent JSON response.
 *
 * @param error - The caught error (can be any type)
 * @param context - Optional context string for logging
 * @returns NextResponse with consistent error shape
 */
export function handleApiError(
  error: unknown,
  context?: string
): NextResponse<ApiErrorResponse> {
  const appError = AppError.fromUnknown(error);
  const responseBody = appError.toJSON();

  // Log the error for debugging
  logError(appError, context);

  return NextResponse.json(responseBody, {
    status: appError.statusCode,
    headers: {
      "Content-Type": "application/json",
      ...(appError.statusCode === 429 && {
        "Retry-After": "60",
      }),
    },
  });
}

/**
 * Create a consistent success API response.
 *
 * @param data - The response payload
 * @param message - Optional human-readable message
 * @param statusCode - HTTP status code (default: 200)
 * @returns NextResponse with consistent success shape
 */
export function handleApiSuccess<T>(
  data: T,
  message?: string,
  statusCode: number = 200
): NextResponse<ApiSuccessResponse<T>> {
  const responseBody: ApiSuccessResponse<T> = {
    success: true,
    data,
    ...(message && { message }),
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(responseBody, {
    status: statusCode,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

/**
 * Create a streaming success response.
 * Used for SSE (Server-Sent Events) streaming endpoints.
 */
export function handleApiStream(
  stream: ReadableStream<Uint8Array>,
  headers?: Record<string, string>
): NextResponse {
  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      ...headers,
    },
  });
}

// ─── Error Logging ──────────────────────────────────────────────────────────

export interface ErrorLogEntry {
  timestamp: string;
  code: ErrorCodeType;
  message: string;
  statusCode: number;
  context?: string;
  details: Record<string, unknown>;
  cause?: string;
  stack?: string;
}

/** In-memory error log (capped at 100 entries to prevent memory leaks) */
const errorLog: ErrorLogEntry[] = [];
const MAX_LOG_ENTRIES = 100;

/**
 * Log an error to the in-memory log and console.
 */
export function logError(error: AppError | Error | unknown, context?: string): void {
  const appError =
    error instanceof AppError ? error : AppError.fromUnknown(error);

  const entry: ErrorLogEntry = {
    timestamp: appError.timestamp,
    code: appError instanceof AppError ? appError.code : ErrorCode.INTERNAL_ERROR,
    message: appError.message,
    statusCode: appError instanceof AppError ? appError.statusCode : 500,
    context,
    details: appError instanceof AppError ? appError.details : {},
    cause: appError.cause?.message,
    stack: appError.stack,
  };

  // Add to in-memory log
  errorLog.push(entry);
  if (errorLog.length > MAX_LOG_ENTRIES) {
    errorLog.shift();
  }

  // Log to console with structured format
  const logLevel = entry.statusCode >= 500 ? "error" : "warn";
  const logPrefix = context ? `[${context}]` : "";

  console[logLevel](
    `${logPrefix} ${entry.code} (${entry.statusCode}): ${entry.message}`,
    {
      details: entry.details,
      ...(entry.cause && { cause: entry.cause }),
    }
  );

  // Only log stack traces in development
  if (process.env.NODE_ENV === "development" && entry.stack) {
    console.debug(entry.stack);
  }
}

/**
 * Get the recent error log entries.
 */
export function getErrorLog(limit: number = 20): ErrorLogEntry[] {
  return errorLog.slice(-limit);
}

/**
 * Clear the error log.
 */
export function clearErrorLog(): void {
  errorLog.length = 0;
}

/**
 * Get a count of errors by code in the current log.
 */
export function getErrorCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const entry of errorLog) {
    counts[entry.code] = (counts[entry.code] || 0) + 1;
  }
  return counts;
}

// ─── Convenience Error Constructors ─────────────────────────────────────────

export const Errors = {
  providerNotConfigured: (provider: string, details?: Record<string, unknown>) =>
    new AppError(
      ErrorCode.PROVIDER_NOT_CONFIGURED,
      `The ${provider} provider is not configured. Please add your API key.`,
      { provider, ...details }
    ),

  modelNotFound: (model: string, provider: string) =>
    new AppError(ErrorCode.MODEL_NOT_FOUND, `Model "${model}" not found on ${provider}.`, {
      model,
      provider,
    }),

  rateLimited: (provider?: string, retryAfter?: number) =>
    new AppError(
      ErrorCode.RATE_LIMITED,
      provider
        ? `Rate limit exceeded for ${provider}. Please wait and try again.`
        : "Rate limit exceeded. Please wait and try again.",
      { provider, retryAfter }
    ),

  invalidRequest: (message: string, details?: Record<string, unknown>) =>
    new AppError(ErrorCode.INVALID_REQUEST, message, details),

  providerError: (provider: string, message: string, cause?: Error) =>
    new AppError(
      ErrorCode.PROVIDER_ERROR,
      `${provider} error: ${message}`,
      { provider },
      cause
    ),

  streamError: (message?: string, cause?: Error) =>
    new AppError(
      ErrorCode.STREAM_ERROR,
      message || "Streaming failed. The connection was interrupted.",
      {},
      cause
    ),

  databaseError: (operation: string, cause?: Error) =>
    new AppError(
      ErrorCode.DATABASE_ERROR,
      `Database error during ${operation}. Please try again.`,
      { operation },
      cause
    ),

  notFound: (resource: string, id?: string) =>
    new AppError(
      ErrorCode.NOT_FOUND,
      id
        ? `${resource} with id "${id}" was not found.`
        : `${resource} was not found.`,
      { resource, id }
    ),

  unauthorized: (action?: string) =>
    new AppError(
      ErrorCode.UNAUTHORIZED,
      action
        ? `You are not authorized to ${action}.`
        : "You are not authorized to perform this action."
    ),

  internal: (message?: string, cause?: Error) =>
    new AppError(
      ErrorCode.INTERNAL_ERROR,
      message || "An unexpected error occurred.",
      {},
      cause
    ),
};
