import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";
import type { Db } from "./db";

// The pooled DATABASE_URL for app traffic. attachDatabasePool lets Vercel
// close idle connections before a function instance is suspended.
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
attachDatabasePool(pool);

export const db: Db = {
  query: async <Row,>(sql: string, params?: unknown[]) => {
    const result = await pool.query(sql, params);
    return { rows: result.rows as Row[] };
  },
  exec: async (sql) => {
    await pool.query(sql);
  },
};
