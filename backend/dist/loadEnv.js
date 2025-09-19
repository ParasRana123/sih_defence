"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadEnv = loadEnv;
const dotenv_1 = __importDefault(require("dotenv"));
const zod_1 = require("zod");
function loadEnv() {
    dotenv_1.default.config({ path: '.env' });
    const envSchema = zod_1.z.object({
        PORT: zod_1.z.coerce.number().default(3000),
        NODE_ENV: zod_1.z.enum(['development', 'production']).default('development'),
        DATABASE_URL: zod_1.z.string(),
        JWT_SECRET: zod_1.z.string(),
    });
    return envSchema.parse(process.env);
}
//# sourceMappingURL=loadEnv.js.map