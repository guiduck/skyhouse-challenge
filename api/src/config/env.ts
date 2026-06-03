import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "dotenv";
import { z } from "zod";

const configDir = path.dirname(fileURLToPath(import.meta.url));
const apiRoot = path.resolve(configDir, "../..");
const repoRoot = path.resolve(apiRoot, "..");

const envFiles = [path.join(repoRoot, ".env"), path.join(repoRoot, ".env.local"), path.join(apiRoot, ".env"), path.join(apiRoot, ".env.local")];

function loadEnvFiles() {
  const fileValues: Record<string, string> = {};

  for (const envFile of envFiles) {
    if (!existsSync(envFile)) {
      continue;
    }

    Object.assign(fileValues, parse(readFileSync(envFile)));
  }

  for (const [key, value] of Object.entries(fileValues)) {
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFiles();

const envSchema = z.object({
  API_PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1).default("postgres://skyhouse:skyhouse@localhost:5433/skyhouse_challenge"),
  CAMPAIGN_UPLOAD_MAX_BYTES: z.coerce.number().int().positive().default(1_000_000),
  OPENAI_API_KEY: z.string().optional().transform((value) => (value?.trim() ? value.trim() : undefined)),
  OPENAI_MODEL: z.string().trim().min(1).default("gpt-4.1-mini"),
  NODE_ENV: z.string().default("development")
});

export const env = envSchema.parse(process.env);
