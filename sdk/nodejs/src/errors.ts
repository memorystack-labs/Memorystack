/**
 * Base error class for MemoryStack SDK
 */
export class MemoryStackError extends Error {
  public readonly statusCode?: number;
  public readonly details?: any;

  constructor(message: string, statusCode?: number, details?: any) {
    super(message);
    this.name = 'MemoryStackError';
    this.statusCode = statusCode;
    this.details = details;
    
    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

/**
 * Authentication error (401)
 */
export class AuthenticationError extends MemoryStackError {
  constructor(message: string = 'Invalid or missing API key', details?: any) {
    super(message, 401, details);
    this.name = 'AuthenticationError';
  }
}

/**
 * Rate limit exceeded error (429)
 */
export class RateLimitError extends MemoryStackError {
  public readonly limit?: number;
  public readonly remaining?: number;
  public readonly reset?: number;

  constructor(
    message: string = 'Rate limit exceeded',
    limit?: number,
    remaining?: number,
    reset?: number
  ) {
    super(message, 429);
    this.name = 'RateLimitError';
    this.limit = limit;
    this.remaining = remaining;
    this.reset = reset;
  }
}

/**
 * Validation error (400)
 */
export class ValidationError extends MemoryStackError {
  constructor(message: string, details?: any) {
    super(message, 400, details);
    this.name = 'ValidationError';
  }
}

/**
 * Not found error (404)
 */
export class NotFoundError extends MemoryStackError {
  constructor(message: string = 'Resource not found') {
    super(message, 404);
    this.name = 'NotFoundError';
  }
}

/**
 * Network error
 */
export class NetworkError extends MemoryStackError {
  constructor(message: string, originalError?: Error) {
    super(message, undefined, originalError);
    this.name = 'NetworkError';
  }
}


