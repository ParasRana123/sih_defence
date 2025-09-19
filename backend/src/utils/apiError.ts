export type ApiErrorDetails = Record<string, unknown> | undefined;

export class apiError extends Error {
  statusCode: number;
  isOperational: boolean;
  details?: ApiErrorDetails;

  constructor(statusCode: number, message: string, details?: ApiErrorDetails, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;
    Object.setPrototypeOf(this, apiError.prototype);
    this.name = 'apiError';
    Error.captureStackTrace?.(this, this.constructor);
  }

  static badRequest(message = 'Bad Request', details?: ApiErrorDetails) {
    return new apiError(400, message, details);
  }

  static unauthorized(message = 'Unauthorized', details?: ApiErrorDetails) {
    return new apiError(401, message, details);
  }

  static forbidden(message = 'Forbidden', details?: ApiErrorDetails) {
    return new apiError(403, message, details);
  }

  static notFound(message = 'Not Found', details?: ApiErrorDetails) {
    return new apiError(404, message, details);
  }

  static conflict(message = 'Conflict', details?: ApiErrorDetails) {
    return new apiError(409, message, details);
  }

  static tooManyRequests(message = 'Too Many Requests', details?: ApiErrorDetails) {
    return new apiError(429, message, details);
  }

  static internal(message = 'Internal Server Error', details?: ApiErrorDetails) {
    return new apiError(500, message, details, false);
  }
}