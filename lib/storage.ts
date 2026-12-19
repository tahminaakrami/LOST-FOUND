import type { Item } from "./types";

export const STORAGE_KEY = "findit.items.v1";

export function loadStoredItems(): Item[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidItem);
  } catch {
    return [];
  }
}

export function saveStoredItems(items: Item[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

function isValidItem(value: unknown): value is Item {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    (item.status === "lost" || item.status === "found") &&
    typeof item.title === "string" &&
    typeof item.category === "string" &&
    typeof item.location === "string" &&
    typeof item.description === "string" &&
    typeof item.contact === "string" &&
    typeof item.createdAt === "number"
  );
}
