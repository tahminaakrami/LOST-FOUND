"use client";

import { CATEGORIES, VENUES, type CategoryFilter, type FilterTab, type VenueFilter } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BuildingIcon, ChevronDownIcon, VENUE_ICONS } from "./icons";

interface FilterBarProps {
  tab: FilterTab;
  category: CategoryFilter;
  venue: VenueFilter;
  counts: { all: number; lost: number; found: number };
  onTabChange: (tab: FilterTab) => void;
  onCategoryChange: (category: CategoryFilter) => void;
  onVenueChange: (venue: VenueFilter) => void;
}

const TABS: Array<{ value: FilterTab; label: string }> = [
  { value: "all", label: "All Items" },
  { value: "lost", label: "Lost" },
  { value: "found", label: "Found" },
];

export default function FilterBar({
  tab,
  category,
  venue,
  counts,
  onTabChange,
  onCategoryChange,
  onVenueChange,
}: FilterBarProps) {
  const VenueIcon = venue === "all" ? BuildingIcon : VENUE_ICONS[venue];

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
        <label className={cn("venue-filter", venue !== "all" && "is-active")}>
          <VenueIcon size={15} />
          <span className="sr-only">Filter by venue or institution</span>
          <select
            className="venue-filter-select"
            value={venue}
            onChange={(event) => onVenueChange(event.target.value as VenueFilter)}
            aria-label="Filter by venue or institution"
          >
            <option value="all">All venues</option>
            {VENUES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <ChevronDownIcon size={14} />
        </label>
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
