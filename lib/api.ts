import type { Item, ItemDraft } from "./types";

interface ApiErrorBody {
  error?: string;
  fields?: Record<string, string>;
}

export class ApiError extends Error {
  status: number;
  fields: Record<string, string> | undefined;

  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

async function request<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, { ...init, cache: "no-store" });
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const data = (body && typeof body === "object" ? body : {}) as ApiErrorBody;
    throw new ApiError(data.error ?? "Something went wrong. Please try again.", response.status, data.fields);
  }

  return body as T;
}

export async function fetchItems(signal?: AbortSignal): Promise<Item[]> {
  const data = await request<{ items?: Item[] }>("/api/items", { signal });
  return Array.isArray(data.items) ? data.items : [];
}

export async function postItem(draft: ItemDraft): Promise<Item> {
  const data = await request<{ item?: Item }>("/api/items", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(draft),
  });

  if (!data.item) throw new ApiError("The server returned an unexpected response.", 500);
  return data.item;
}
