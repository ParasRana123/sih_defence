export interface ApiResponseMeta {
    [key: string]: unknown;
}
export declare class apiResponse<T = unknown> {
    statusCode: number;
    success: boolean;
    message: string;
    data?: T;
    meta?: ApiResponseMeta;
    constructor(statusCode: number, message: string, data?: T, meta?: ApiResponseMeta);
    static ok<T>(data?: T, message?: string, meta?: ApiResponseMeta): apiResponse<T>;
    static created<T>(data?: T, message?: string, meta?: ApiResponseMeta): apiResponse<T>;
}
