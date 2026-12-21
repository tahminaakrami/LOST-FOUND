"use client";

import type { CSSProperties } from "react";
import { CATEGORY_META, type Item } from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";
import { CATEGORY_ICONS, CheckIcon, ClockIcon, PinIcon, SearchXIcon, VENUE_ICONS } from "./icons";

interface ItemCardProps {
  item: Item;
  index: number;
  highlighted?: boolean;
  onContact: (item: Item) => void;
}

export default function ItemCard({ item, index, highlighted = false, onContact }: ItemCardProps) {
  const isLost = item.status === "lost";
  const CategoryIcon = CATEGORY_ICONS[item.category] ?? CATEGORY_ICONS.Other;
  const VenueIcon = VENUE_ICONS[item.venue] ?? VENUE_ICONS["Public / Other"];
  const slug = CATEGORY_META[item.category]?.slug ?? "other";
  const style = { "--enter-delay": `${Math.min(index, 8) * 60}ms` } as CSSProperties;

  return (
    <article className={cn("card", highlighted && "card--new")} style={style}>
      <div className={cn("card-media", `card-media--${slug}`)}>
        {item.image ? (
          <img className="card-img" src={item.image} alt={item.title} loading="lazy" decoding="async" />
        ) : (
          <div className="card-placeholder">
            <span className="card-placeholder-icon">
              <CategoryIcon size={42} />
            </span>
            <span className="card-placeholder-label">{item.category}</span>
          </div>
        )}
        <div className="card-badges">
          <span className={cn("badge", isLost ? "badge--lost" : "badge--found")}>
            {isLost ? <SearchXIcon size={13} /> : <CheckIcon size={13} />}
            {isLost ? "Lost" : "Found"}
          </span>
          <span className="chip-cat">
            <CategoryIcon size={13} />
            {item.category}
          </span>
        </div>
      </div>

      <div className="card-body">
        <span className="card-venue">
          <VenueIcon size={13} />
          {item.venue}
        </span>
        <h3 className="card-title">{item.title}</h3>
        <p className="card-location">
          <PinIcon size={15} />
          <span>{item.location}</span>
        </p>
        <p className="card-desc">{item.description}</p>
        <div className="card-footer">
          <span className="card-time">
            <ClockIcon size={14} />
            {formatRelativeTime(item.createdAt)}
          </span>
          <button
            type="button"
            className="btn-contact"
            onClick={() => onContact(item)}
            aria-label={`Contact about ${item.title}`}
          >
            Contact / Claim
          </button>
        </div>
      </div>
    </article>
  );
}
