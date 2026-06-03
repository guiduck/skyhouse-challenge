import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  API_PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1).default("postgres://skyhouse:skyhouse@localhost:5433/skyhouse_challenge"),
  CAMPAIGN_UPLOAD_MAX_BYTES: z.coerce.number().int().positive().default(1_000_000),
  NODE_ENV: z.string().default("development")
});

export const env = envSchema.parse(process.env);
