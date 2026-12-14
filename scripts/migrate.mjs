// npm run db:migrate — applies db/migrations/*.sql to the linked Neon branch.
// Uses the direct (unpooled) connection: one session, so each migration's
// begin/commit stays on the same connection.
import pg from "pg";
import { migrate } from "../lib/db/migrate.ts";
import { loadMigrations } from "../lib/db/migrationFiles.ts";

const url = process.env.DATABASE_URL_UNPOOLED;
if (!url) {
  console.error("DATABASE_URL_UNPOOLED is not set. Run `neon env pull` first.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const applied = await migrate(
    {
      query: (sql, params) => client.query(sql, params),
      exec: async (sql) => {
        await client.query(sql);
      },
    },
    await loadMigrations(),
  );
  console.log(
    applied.length > 0
      ? `Applied: ${applied.join(", ")}`
      : "Database is up to date",
  );
} finally {
  await client.end();
}
