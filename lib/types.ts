export type ItemStatus = "lost" | "found";

export type Category =
  | "Documents & IDs"
  | "Electronics"
  | "Keys & Wallet"
  | "Bags & Personal"
  | "Other";

export interface Item {
  id: string;
  status: ItemStatus;
  title: string;
  category: Category;
  location: string;
  description: string;
  contact: string;
  image: string | null;
  createdAt: number;
  demo?: boolean;
}

export type FilterTab = "all" | ItemStatus;
export type CategoryFilter = "all" | Category;

export const CATEGORIES: Category[] = [
  "Documents & IDs",
  "Electronics",
  "Keys & Wallet",
  "Bags & Personal",
  "Other",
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
