import { neon } from "@neondatabase/serverless";
import { randomUUID } from "node:crypto";
import { DEMO_SEEDS } from "./demo-data";
import { VENUES, type Category, type Item, type ItemDraft, type ItemStatus, type Venue } from "./types";

type Sql = ReturnType<typeof neon>;

interface ItemRow {
  id: string;
  status: ItemStatus;
  title: string;
  category: Category;
  venue: Venue;
  location: string;
  description: string;
  contact: string;
  image_url: string | null;
  created_at: string | Date;
}

export interface ItemFilters {
  q?: string;
  status?: ItemStatus;
  category?: Category;
  venue?: Venue;
  sort?: "newest" | "oldest";
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL is not set");
    this.name = "DatabaseNotConfiguredError";
  }
}

let client: Sql | null = null;
let initPromise: Promise<void> | null = null;

function getSql(): Sql {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) throw new DatabaseNotConfiguredError();
  if (!client) client = neon(url);
  return client;
}

function toItem(row: ItemRow): Item {
  const parsed = row.created_at instanceof Date ? row.created_at.getTime() : Date.parse(row.created_at);
  const venue = VENUES.includes(row.venue) ? row.venue : "Public / Other";
  return {
    id: row.id,
    status: row.status,
    title: row.title,
    category: row.category,
    venue,
    location: row.location,
    description: row.description,
    contact: row.contact,
    image: row.image_url,
    createdAt: Number.isFinite(parsed) ? parsed : Date.now(),
    demo: row.id.startsWith("demo-"),
  };
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

async function seedDemoItems(sql: Sql): Promise<void> {
  await sql.transaction(
    DEMO_SEEDS.map(
      (seed) => sql`
        INSERT INTO items (id, status, title, category, venue, location, description, contact, image_url, created_at)
        VALUES (
          ${seed.id},
          ${seed.status},
          ${seed.title},
          ${seed.category},
          ${seed.venue},
          ${seed.location},
          ${seed.description},
          ${seed.contact},
          ${seed.image},
          NOW() - (${seed.hoursAgo}::int * INTERVAL '1 hour')
        )
        ON CONFLICT (id) DO UPDATE SET
          status = EXCLUDED.status,
          title = EXCLUDED.title,
          category = EXCLUDED.category,
          venue = EXCLUDED.venue,
          location = EXCLUDED.location,
          description = EXCLUDED.description,
          contact = EXCLUDED.contact,
          image_url = EXCLUDED.image_url,
          created_at = EXCLUDED.created_at
        WHERE items.status IS DISTINCT FROM EXCLUDED.status
          OR items.title IS DISTINCT FROM EXCLUDED.title
          OR items.category IS DISTINCT FROM EXCLUDED.category
          OR items.venue IS DISTINCT FROM EXCLUDED.venue
          OR items.location IS DISTINCT FROM EXCLUDED.location
          OR items.description IS DISTINCT FROM EXCLUDED.description
          OR items.contact IS DISTINCT FROM EXCLUDED.contact
          OR items.image_url IS DISTINCT FROM EXCLUDED.image_url
      `,
    ),
  );
}

async function initializeDatabase(): Promise<void> {
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL CHECK (status IN ('lost', 'found')),
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      venue TEXT NOT NULL DEFAULT 'Public / Other',
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      contact TEXT NOT NULL,
      image_url TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE items ADD COLUMN IF NOT EXISTS venue TEXT NOT NULL DEFAULT 'Public / Other'`;
  await sql`CREATE INDEX IF NOT EXISTS items_created_at_idx ON items (created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS items_venue_idx ON items (venue)`;
  await seedDemoItems(sql);
}

export async function ensureDatabase(): Promise<void> {
  if (!initPromise) {
    initPromise = initializeDatabase().catch((error) => {
      initPromise = null;
      throw error;
    });
  }
  return initPromise;
}

export async function listItems(filters: ItemFilters = {}): Promise<Item[]> {
  await ensureDatabase();
  const sql = getSql();
  const conditions: string[] = [];
  const params: string[] = [];

  if (filters.status) {
    params.push(filters.status);
    conditions.push(`status = $${params.length}`);
  }

  if (filters.category) {
    params.push(filters.category);
    conditions.push(`category = $${params.length}`);
  }

  if (filters.venue) {
    params.push(filters.venue);
    conditions.push(`venue = $${params.length}`);
  }

  if (filters.q) {
    params.push(`%${escapeLike(filters.q)}%`);
    const index = params.length;
    conditions.push(
      `(title ILIKE $${index} ESCAPE '\\' OR description ILIKE $${index} ESCAPE '\\' OR location ILIKE $${index} ESCAPE '\\' OR category ILIKE $${index} ESCAPE '\\' OR venue ILIKE $${index} ESCAPE '\\')`,
    );
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const direction = filters.sort === "oldest" ? "ASC" : "DESC";
  const rows = (await sql.query(
    `SELECT id, status, title, category, venue, location, description, contact, image_url, created_at
     FROM items
     ${where}
     ORDER BY created_at ${direction}, id ${direction}`,
    params,
  )) as ItemRow[];

  return rows.map(toItem);
}

export async function createItem(draft: ItemDraft): Promise<Item> {
  await ensureDatabase();
  const sql = getSql();
  const id = `item-${randomUUID()}`;
  const rows = (await sql`
    INSERT INTO items (id, status, title, category, venue, location, description, contact, image_url)
    VALUES (${id}, ${draft.status}, ${draft.title}, ${draft.category}, ${draft.venue}, ${draft.location}, ${draft.description}, ${draft.contact}, ${draft.image})
    RETURNING id, status, title, category, venue, location, description, contact, image_url, created_at
  `) as ItemRow[];

  return toItem(rows[0]);
}
