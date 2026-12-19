"use client";

import { CATEGORIES, type CategoryFilter, type FilterTab } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FilterBarProps {
  tab: FilterTab;
  category: CategoryFilter;
  counts: { all: number; lost: number; found: number };
  onTabChange: (tab: FilterTab) => void;
  onCategoryChange: (category: CategoryFilter) => void;
}

const TABS: Array<{ value: FilterTab; label: string }> = [
  { value: "all", label: "All Items" },
  { value: "lost", label: "Lost" },
  { value: "found", label: "Found" },
];

export default function FilterBar({ tab, category, counts, onTabChange, onCategoryChange }: FilterBarProps) {
  return (
    <div className="filter-bar">
      <div className="container filter-inner">
        <div className="filter-tabs" role="group" aria-label="Filter by status">
          {TABS.map((item) => (
            <button
              key={item.value}
              type="button"
              className={cn("tab", `tab--${item.value}`, tab === item.value && "is-active")}
              aria-pressed={tab === item.value}
              onClick={() => onTabChange(item.value)}
            >
              {item.value !== "all" && <span className={`tab-dot tab-dot--${item.value}`} aria-hidden="true" />}
              {item.label}
              <span className="tab-count">{counts[item.value]}</span>
            </button>
          ))}
        </div>
        <span className="filter-divider" aria-hidden="true" />
        <div className="filter-cats" role="group" aria-label="Filter by category">
          <button
            type="button"
            className={cn("cat-pill", category === "all" && "is-active")}
            aria-pressed={category === "all"}
            onClick={() => onCategoryChange("all")}
          >
            All categories
          </button>
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              className={cn("cat-pill", category === item && "is-active")}
              aria-pressed={category === item}
              onClick={() => onCategoryChange(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
