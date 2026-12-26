import type { NextRequest } from "next/server";
import { createItem, DatabaseNotConfiguredError, listItems } from "@/lib/db";
import { CORS_HEADERS } from "@/lib/discovery";
import {
  CATEGORIES,
  ITEM_LIMITS,
  VENUES,
  type Category,
  type ItemStatus,
  type Venue,
} from "@/lib/types";
import { validateItemInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

const noStore = { ...CORS_HEADERS, "Cache-Control": "no-store" };

function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: noStore });
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

function handleError(error: unknown, action: "load" | "post"): Response {
  if (error instanceof DatabaseNotConfiguredError) {
    return json(
      {
        error:
          action === "load"
            ? "The feed is temporarily unavailable. Please try again shortly."
            : "Posting is temporarily unavailable. Please try again shortly.",
      },
      503,
    );
  }

  console.error(`Failed to ${action} items`, error);
  return json(
    {
      error:
        action === "load"
          ? "We couldn't load the feed right now. Please try again."
          : "We couldn't post your item right now. Please try again.",
    },
    500,
  );
}

export async function GET(request: NextRequest): Promise<Response> {
  const params = request.nextUrl.searchParams;
  const status = params.get("status");
  const category = params.get("category");
  const venue = params.get("venue");
  const sort = params.get("sort");
  const q = params.get("q")?.trim() ?? "";

  if (status !== null && status !== "lost" && status !== "found") {
    return json({ error: "Status must be lost or found." }, 400);
  }
  if (category !== null && !CATEGORIES.includes(category as Category)) {
    return json({ error: "That category does not exist." }, 400);
  }
  if (venue !== null && !VENUES.includes(venue as Venue)) {
    return json({ error: "That venue does not exist." }, 400);
  }
  if (sort !== null && sort !== "newest" && sort !== "oldest") {
    return json({ error: "Sort must be newest or oldest." }, 400);
  }
  if (q.length > ITEM_LIMITS.searchMax) {
    return json({ error: "Search text is too long." }, 400);
  }

  try {
    const items = await listItems({
      q: q || undefined,
      status: (status ?? undefined) as ItemStatus | undefined,
      category: (category ?? undefined) as Category | undefined,
      venue: (venue ?? undefined) as Venue | undefined,
      sort: (sort ?? undefined) as "newest" | "oldest" | undefined,
    });
    return json({ items });
  } catch (error) {
    return handleError(error, "load");
  }
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Please send the item as JSON." }, 400);
  }

  const { draft, fields } = validateItemInput(body);
  if (!draft) {
    return json({ error: "Please check the highlighted fields.", fields }, 400);
  }

  try {
    const item = await createItem(draft);
    return json({ item }, 201);
  } catch (error) {
    return handleError(error, "post");
  }
}
