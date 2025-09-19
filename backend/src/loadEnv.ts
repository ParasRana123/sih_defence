import dotenv from 'dotenv';
import { z } from 'zod';

export function loadEnv() {
  dotenv.config({ path: '.env' });
  const envSchema = z.object({
    PORT: z.coerce.number().default(3000),
    NODE_ENV: z.enum(['development', 'production']).default('development'),
    DATABASE_URL: z.string(),
    JWT_SECRET: z.string(),
  });
  return envSchema.parse(process.env);
}