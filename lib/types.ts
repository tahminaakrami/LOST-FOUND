export type ItemStatus = "lost" | "found";

export type Category =
  | "Documents & IDs"
  | "Electronics"
  | "Keys & Wallet"
  | "Bags & Personal"
  | "Other";

export type Venue =
  | "Herat University"
  | "Herat Regional Hospital"
  | "Schools & Academies"
  | "Office / Conference"
  | "Public / Other";

export interface Item {
  id: string;
  status: ItemStatus;
  title: string;
  category: Category;
  venue: Venue;
  location: string;
  description: string;
  contact: string;
  image: string | null;
  createdAt: number;
  demo?: boolean;
}

export type ItemDraft = Omit<Item, "id" | "createdAt" | "demo">;

export const ITEM_LIMITS = {
  titleMin: 3,
  titleMax: 70,
  locationMin: 2,
  locationMax: 80,
  descriptionMin: 10,
  descriptionMax: 400,
  contactMin: 5,
  contactMax: 60,
  imageMax: 2_000_000,
  searchMax: 80,
} as const;

export type FilterTab = "all" | ItemStatus;
export type CategoryFilter = "all" | Category;
export type VenueFilter = "all" | Venue;

export const CATEGORIES: Category[] = [
  "Documents & IDs",
  "Electronics",
  "Keys & Wallet",
  "Bags & Personal",
  "Other",
];

export const VENUES: Venue[] = [
  "Herat University",
  "Herat Regional Hospital",
  "Schools & Academies",
  "Office / Conference",
  "Public / Other",
];

export const CATEGORY_META: Record<
  Category,
  { slug: string; label: string }
> = {
  "Documents & IDs": { slug: "docs", label: "Documents & IDs" },
  Electronics: { slug: "electronics", label: "Electronics" },
  "Keys & Wallet": { slug: "keys", label: "Keys & Wallet" },
  "Bags & Personal": { slug: "bags", label: "Bags & Personal" },
  Other: { slug: "other", label: "Other" },
};
