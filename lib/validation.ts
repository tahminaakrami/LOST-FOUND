import {
  CATEGORIES,
  ITEM_LIMITS,
  VENUES,
  type Category,
  type ItemDraft,
  type ItemStatus,
  type Venue,
} from "./types";

export type ItemField =
  | "status"
  | "title"
  | "category"
  | "venue"
  | "location"
  | "description"
  | "contact"
  | "image";

export interface ItemValidation {
  draft?: ItemDraft;
  fields?: Partial<Record<ItemField, string>>;
}

function readText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateItemInput(value: unknown): ItemValidation {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { fields: { title: "Please send the item details." } };
  }

  const input = value as Record<string, unknown>;
  const status = readText(input.status);
  const title = readText(input.title);
  const category = readText(input.category);
  const venue = readText(input.venue);
  const location = readText(input.location);
  const description = readText(input.description);
  const contact = readText(input.contact);
  const imageValue = input.image;
  const fields: Partial<Record<ItemField, string>> = {};

  if (status !== "lost" && status !== "found") {
    fields.status = "Choose whether the item was lost or found.";
  }
  if (title.length < ITEM_LIMITS.titleMin || title.length > ITEM_LIMITS.titleMax) {
    fields.title = "Give your item a short, clear title.";
  }
  if (!CATEGORIES.includes(category as Category)) {
    fields.category = "Pick the category that fits best.";
  }
  if (!VENUES.includes(venue as Venue)) {
    fields.venue = "Choose the venue or institution.";
  }
  if (location.length < ITEM_LIMITS.locationMin || location.length > ITEM_LIMITS.locationMax) {
    fields.location = "Tell people which room, desk or area it was lost or found in.";
  }
  if (description.length < ITEM_LIMITS.descriptionMin || description.length > ITEM_LIMITS.descriptionMax) {
    fields.description = "Add a few details so the right person can recognise it.";
  }
  if (contact.length < ITEM_LIMITS.contactMin || contact.length > ITEM_LIMITS.contactMax) {
    fields.contact = "Add a phone number or WhatsApp so people can reach you.";
  }

  let image: string | null = null;
  if (imageValue !== null && imageValue !== undefined && imageValue !== "") {
    if (typeof imageValue !== "string") {
      fields.image = "That photo could not be read. Please choose another one.";
    } else if (imageValue.length > ITEM_LIMITS.imageMax) {
      fields.image = "That photo is too large. Please choose a smaller one.";
    } else if (!/^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(imageValue)) {
      fields.image = "That photo format is not supported. Please choose a JPG, PNG or WebP image.";
    } else {
      image = imageValue;
    }
  }

  if (Object.keys(fields).length > 0) return { fields };

  return {
    draft: {
      status: status as ItemStatus,
      title,
      category: category as Category,
      venue: venue as Venue,
      location,
      description,
      contact,
      image,
    },
  };
}
