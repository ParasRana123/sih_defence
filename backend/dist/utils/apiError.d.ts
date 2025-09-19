export type ApiErrorDetails = Record<string, unknown> | undefined;
export declare class apiError extends Error {
    statusCode: number;
    isOperational: boolean;
    details?: ApiErrorDetails;
    constructor(statusCode: number, message: string, details?: ApiErrorDetails, isOperational?: boolean);
    static badRequest(message?: string, details?: ApiErrorDetails): apiError;
    static unauthorized(message?: string, details?: ApiErrorDetails): apiError;
    static forbidden(message?: string, details?: ApiErrorDetails): apiError;
    static notFound(message?: string, details?: ApiErrorDetails): apiError;
    static conflict(message?: string, details?: ApiErrorDetails): apiError;
    static tooManyRequests(message?: string, details?: ApiErrorDetails): apiError;
    static internal(message?: string, details?: ApiErrorDetails): apiError;
}
