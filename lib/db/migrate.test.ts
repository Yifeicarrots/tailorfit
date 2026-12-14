import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import { migrate, type Migration } from "@/lib/db/migrate";
import { pgliteDb } from "@/lib/db/testDb";

const first: Migration = {
  name: "001_first",
  sql: "create table a (id int); create table b (id int);",
};
const second: Migration = {
  name: "002_second",
  sql: "create table c (id int);",
};

async function tables(pg: PGlite) {
  const { rows } = await pg.query<{ name: string }>(
    "select table_name as name from information_schema.tables where table_schema = 'public' order by table_name",
  );
  return rows.map((row) => row.name);
}

describe("migrate", () => {
  it("applies migrations in order and records each one", async () => {
    const pg = new PGlite();
    const applied = await migrate(pgliteDb(pg), [first, second]);
    expect(applied).toEqual(["001_first", "002_second"]);
    expect(await tables(pg)).toEqual(["a", "b", "c", "schema_migrations"]);
  });

  it("skips migrations that were already applied", async () => {
    const pg = new PGlite();
    await migrate(pgliteDb(pg), [first]);
    expect(await migrate(pgliteDb(pg), [first, second])).toEqual([
      "002_second",
    ]);
    expect(await migrate(pgliteDb(pg), [first, second])).toEqual([]);
  });

  it("rolls back a failing migration and doesn't record it", async () => {
    const pg = new PGlite();
    const broken: Migration = {
      name: "002_broken",
      sql: "create table c (id int); select * from missing_table;",
    };
    await expect(migrate(pgliteDb(pg), [first, broken])).rejects.toThrow();
    expect(await tables(pg)).toEqual(["a", "b", "schema_migrations"]);
    expect(await migrate(pgliteDb(pg), [first, second])).toEqual([
      "002_second",
    ]);
  });
});
