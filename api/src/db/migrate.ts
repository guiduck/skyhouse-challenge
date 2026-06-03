import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPool } from "./client.js";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.join(dirname, "migrations");
const sourceMigrationsDir = path.resolve(dirname, "../../src/db/migrations");

async function readMigrationFiles() {
  try {
    return {
      dir: migrationsDir,
      files: (await readdir(migrationsDir)).filter((file) => file.endsWith(".sql")).sort()
    };
  } catch {
    return {
      dir: sourceMigrationsDir,
      files: (await readdir(sourceMigrationsDir)).filter((file) => file.endsWith(".sql")).sort()
    };
  }
}

export async function runMigrations() {
  const { dir, files } = await readMigrationFiles();
  const pool = getPool();

  for (const file of files) {
    const sql = await readFile(path.join(dir, file), "utf8");
    await pool.query(sql);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runMigrations()
    .then(() => {
      console.log("Campaign migrations complete.");
      return getPool().end();
    })
    .catch((error: unknown) => {
      console.error(error);
      process.exitCode = 1;
    });
}
