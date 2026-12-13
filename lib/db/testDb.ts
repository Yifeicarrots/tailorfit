import { PGlite } from "@electric-sql/pglite";
import type { Db } from "./db";
import { migrate } from "./migrate";
import { loadMigrations } from "./migrationFiles";

// Test helper: adapts an in-process PGlite database to Db.
export function pgliteDb(pg: PGlite): Db {
  return {
    query: async <Row,>(sql: string, params?: unknown[]) => {
      const { rows } = await pg.query<Row>(sql, params);
      return { rows };
    },
    exec: async (sql) => {
      await pg.exec(sql);
    },
  };
}

// A fresh in-process database with every migration in db/migrations applied.
export async function migratedTestDb(): Promise<Db> {
  const db = pgliteDb(new PGlite());
  await migrate(db, await loadMigrations());
  return db;
}
