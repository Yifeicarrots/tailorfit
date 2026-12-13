import type { PGlite } from "@electric-sql/pglite";
import type { Db } from "./db";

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
