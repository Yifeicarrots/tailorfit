import {
  experienceLibrarySchema,
  experienceSchema,
  type ExperienceLibrary,
} from "@/lib/types";
import { sampleLibrary } from "@/lib/library/sampleLibrary";
import type { Db } from "./db";

type Outcome = { ok: true } | { ok: false; error: string };

type ItemRow = {
  id: string;
  type: string;
  title: string;
  organization: string | null;
  start_date: string;
  end_date: string | null;
  bullets: unknown;
};

// Every query is scoped to one user and uses parameters, never string-built
// SQL. Rows are checked with the shared Zod schema on the way out.
export async function listLibrary(
  db: Db,
  userId: string,
): Promise<ExperienceLibrary> {
  const { rows } = await db.query<ItemRow>(
    `select id, type, title, organization, start_date, end_date, bullets
       from library_items where user_id = $1 order by position`,
    [userId],
  );
  return experienceLibrarySchema.parse(
    rows.map((row) => ({
      id: row.id,
      type: row.type,
      title: row.title,
      ...(row.organization === null ? {} : { organization: row.organization }),
      startDate: row.start_date,
      endDate: row.end_date,
      bullets: row.bullets,
    })),
  );
}

// Adds the item, or replaces the user's item with the same ID in place.
// `item` comes from a Server Action, so it is untrusted until parsed.
export async function saveItem(
  db: Db,
  userId: string,
  item: unknown,
): Promise<Outcome> {
  const parsed = experienceSchema.safeParse(item);
  if (!parsed.success) return { ok: false, error: "The item is invalid" };
  const value = parsed.data;
  await db.query(
    `insert into library_items
       (user_id, id, position, type, title, organization, start_date, end_date, bullets)
     values ($1, $2,
       (select coalesce(max(position) + 1, 0) from library_items where user_id = $1),
       $3, $4, $5, $6, $7, $8)
     on conflict (user_id, id) do update set
       type = excluded.type, title = excluded.title,
       organization = excluded.organization, start_date = excluded.start_date,
       end_date = excluded.end_date, bullets = excluded.bullets`,
    [
      userId,
      value.id,
      value.type,
      value.title,
      value.organization ?? null,
      value.startDate,
      value.endDate,
      JSON.stringify(value.bullets),
    ],
  );
  return { ok: true };
}

export async function deleteItem(
  db: Db,
  userId: string,
  id: string,
): Promise<void> {
  await db.query("delete from library_items where user_id = $1 and id = $2", [
    userId,
    id,
  ]);
}

// One statement, so it inserts the whole sample or nothing, and only when
// the user has no items.
export async function fillWithSample(db: Db, userId: string): Promise<void> {
  await db.query(
    `insert into library_items
       (user_id, id, position, type, title, organization, start_date, end_date, bullets)
     select $1, e.item->>'id', e.ord - 1, e.item->>'type', e.item->>'title',
            e.item->>'organization', e.item->>'startDate', e.item->>'endDate',
            e.item->'bullets'
       from jsonb_array_elements($2::jsonb) with ordinality as e(item, ord)
      where not exists (select 1 from library_items where user_id = $1)`,
    [userId, JSON.stringify(sampleLibrary)],
  );
}
