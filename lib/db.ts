import { neon } from "@neondatabase/serverless";
import { randomUUID } from "node:crypto";
import { DEMO_SEEDS } from "./demo-data";
import type { Category, Item, ItemDraft, ItemStatus } from "./types";

type Sql = ReturnType<typeof neon>;

interface ItemRow {
  id: string;
  status: ItemStatus;
  title: string;
  category: Category;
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
  return {
    id: row.id,
    status: row.status,
    title: row.title,
    category: row.category,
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
  const rows = (await sql`SELECT COUNT(*)::int AS count FROM items`) as Array<{ count: number }>;
  if (Number(rows[0]?.count ?? 0) > 0) return;

  await sql.transaction(
    DEMO_SEEDS.map(
      (seed) => sql`
        INSERT INTO items (id, status, title, category, location, description, contact, image_url, created_at)
        VALUES (
          ${seed.id},
          ${seed.status},
          ${seed.title},
          ${seed.category},
          ${seed.location},
          ${seed.description},
          ${seed.contact},
          ${seed.image},
          NOW() - (${seed.hoursAgo}::int * INTERVAL '1 hour')
        )
        ON CONFLICT (id) DO NOTHING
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
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      contact TEXT NOT NULL,
      image_url TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS items_created_at_idx ON items (created_at DESC)`;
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

  if (filters.q) {
    params.push(`%${escapeLike(filters.q)}%`);
    const index = params.length;
    conditions.push(
      `(title ILIKE $${index} ESCAPE '\\' OR description ILIKE $${index} ESCAPE '\\' OR location ILIKE $${index} ESCAPE '\\' OR category ILIKE $${index} ESCAPE '\\')`,
    );
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const direction = filters.sort === "oldest" ? "ASC" : "DESC";
  const rows = (await sql.query(
    `SELECT id, status, title, category, location, description, contact, image_url, created_at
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
    INSERT INTO items (id, status, title, category, location, description, contact, image_url)
    VALUES (${id}, ${draft.status}, ${draft.title}, ${draft.category}, ${draft.location}, ${draft.description}, ${draft.contact}, ${draft.image})
    RETURNING id, status, title, category, location, description, contact, image_url, created_at
  `) as ItemRow[];

  return toItem(rows[0]);
}
