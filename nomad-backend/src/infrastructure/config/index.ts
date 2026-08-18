import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  PORT: z.string().transform(Number).default('5000'),
  JWT_SECRET: z.string().min(8),
});

export const config = envSchema.parse(process.env);