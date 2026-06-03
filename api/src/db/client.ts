import pg from "pg";
import { env } from "../config/env.js";

const { Pool } = pg;

export type DatabaseClient = Pick<pg.PoolClient, "query">;

let pool: pg.Pool | null = null;

export function getPool() {
  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required for campaign persistence");
  }

  pool ??= new Pool({ connectionString: env.DATABASE_URL });
  return pool;
}

export async function withTransaction<T>(callback: (client: DatabaseClient) => Promise<T>) {
  const client = await getPool().connect();

  try {
    await client.query("begin");
    const result = await callback(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
