import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { Migration } from "./migrate";

const MIGRATIONS_DIR = path.join(process.cwd(), "db", "migrations");

// Reads db/migrations/*.sql, sorted by file name (001_, 002_, …).
export async function loadMigrations(
  dir = MIGRATIONS_DIR,
): Promise<Migration[]> {
  const files = (await readdir(dir))
    .filter((file) => file.endsWith(".sql"))
    .sort();
  return Promise.all(
    files.map(async (file) => ({
      name: file.replace(/\.sql$/, ""),
      sql: await readFile(path.join(dir, file), "utf8"),
    })),
  );
}
