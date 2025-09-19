export interface ApiResponseMeta {
  [key: string]: unknown;
}

export class apiResponse<T = unknown> {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
  meta?: ApiResponseMeta;

  constructor(statusCode: number, message: string, data?: T, meta?: ApiResponseMeta) {
    this.statusCode = statusCode;
    this.success = statusCode >= 200 && statusCode < 400;
    this.message = message;
    this.data = data;
    this.meta = meta;
  }

  static ok<T>(data?: T, message = 'OK', meta?: ApiResponseMeta) {
    return new apiResponse<T>(200, message, data, meta);
  }

  static created<T>(data?: T, message = 'Created', meta?: ApiResponseMeta) {
    return new apiResponse<T>(201, message, data, meta);
  }
}