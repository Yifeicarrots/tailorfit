import type { Db } from "./db";

export type Migration = { name: string; sql: string };

// Applies each migration not yet recorded, in the order given, inside its
// own transaction. `db` must be a single connection (not a pool), so begin
// and commit run on the same session. Returns the names it applied.
export async function migrate(
  db: Db,
  migrations: Migration[],
): Promise<string[]> {
  await db.exec(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const { rows } = await db.query<{ name: string }>(
    "select name from schema_migrations",
  );
  const done = new Set(rows.map((row) => row.name));
  const applied: string[] = [];
  for (const migration of migrations) {
    if (done.has(migration.name)) continue;
    await db.exec("begin");
    try {
      await db.exec(migration.sql);
      await db.query("insert into schema_migrations (name) values ($1)", [
        migration.name,
      ]);
      await db.exec("commit");
    } catch (error) {
      await db.exec("rollback");
      throw error;
    }
    applied.push(migration.name);
  }
  return applied;
}
