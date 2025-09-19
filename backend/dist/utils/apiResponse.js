"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiResponse = void 0;
class apiResponse {
    constructor(statusCode, message, data, meta) {
        this.statusCode = statusCode;
        this.success = statusCode >= 200 && statusCode < 400;
        this.message = message;
        this.data = data;
        this.meta = meta;
    }
    static ok(data, message = 'OK', meta) {
        return new apiResponse(200, message, data, meta);
    }
    static created(data, message = 'Created', meta) {
        return new apiResponse(201, message, data, meta);
    }
}
exports.apiResponse = apiResponse;
//# sourceMappingURL=apiResponse.js.map