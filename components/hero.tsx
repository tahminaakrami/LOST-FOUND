"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { CATEGORIES, VENUES, type Item } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  CATEGORY_ICONS,
  CheckIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  SearchXIcon,
  SparkleIcon,
  VENUE_ICONS,
  XIcon,
} from "./icons";

interface HeroProps {
  stats: { all: number; lost: number; found: number };
  items: Item[];
  query: string;
  onQueryChange: (value: string) => void;
  onReport: () => void;
  searchRef: RefObject<HTMLInputElement | null>;
}

const SUGGESTIONS = ["Herat University", "Hospital", "Student ID", "Wallet", "Keys"];

interface Suggestion {
  key: string;
  label: string;
  meta: string;
  value: string;
  kind: "Venue" | "Category" | "Item";
  Icon: ComponentType<{ size?: number }>;
}

export default function Hero({ stats, items, query, onQueryChange, onReport, searchRef }: HeroProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const needle = query.trim().toLowerCase();

  const suggestions = useMemo<Suggestion[]>(() => {
    const matches = (text: string) => !needle || text.toLowerCase().includes(needle);

    const venueMatches: Suggestion[] = VENUES.filter(matches).map((venue) => ({
      key: `venue-${venue}`,
      label: venue,
      meta: "Venue board · staff & visitors",
      value: venue,
      kind: "Venue",
      Icon: VENUE_ICONS[venue],
    }));

    const categoryMatches: Suggestion[] = needle
      ? CATEGORIES.filter(matches).map((category) => ({
          key: `category-${category}`,
          label: category,
          meta: "Category · all venues",
          value: category,
          kind: "Category",
          Icon: CATEGORY_ICONS[category],
        }))
      : [];

    const itemMatches: Suggestion[] = items
      .filter(
        (item) =>
          matches(item.title) ||
          matches(item.venue) ||
          matches(item.location) ||
          matches(item.category),
      )
      .slice(0, needle ? 5 : 3)
      .map((item) => ({
        key: `item-${item.id}`,
        label: item.title,
        meta: `${item.venue} · ${item.location}`,
        value: item.title,
        kind: "Item",
        Icon: CATEGORY_ICONS[item.category] ?? CATEGORY_ICONS.Other,
      }));

    return [...venueMatches, ...categoryMatches, ...itemMatches].slice(0, 9);
  }, [items, needle]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [needle]);

  function choose(suggestion: Suggestion) {
    onQueryChange(suggestion.value);
    searchRef.current?.focus({ preventScroll: true });
    setOpen(false);
    setActiveIndex(-1);
    window.setTimeout(() => {
      document.getElementById("feed")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  }

  function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      if (suggestions.length > 0) {
        setActiveIndex((index) => (index + 1) % suggestions.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (suggestions.length > 0) {
        setOpen(true);
        setActiveIndex((index) => (index <= 0 ? suggestions.length - 1 : index - 1));
      }
      return;
    }

    if (event.key === "Enter" && open && activeIndex >= 0) {
      const suggestion = suggestions[activeIndex];
      if (suggestion) {
        event.preventDefault();
        choose(suggestion);
      }
    }
  }

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-grid-bg" />
        <div className="hero-orb hero-orb--amber" />
        <div className="hero-orb hero-orb--emerald" />
      </div>
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="hero-eyebrow">
            <span className="pulse-dot" />
            Universities · Hospitals · Offices · Events
          </span>
          <h1 id="hero-title" className="hero-title">
            Lost on campus?
            <br />
            <span className="hero-accent">Found on the board.</span>
          </h1>
          <p className="hero-sub">
            The dedicated lost &amp; found board for universities, schools, hospitals, offices and
            conferences. Staff and security desks log found items in seconds — owners check their
            venue&apos;s live board and claim what&apos;s theirs.
          </p>

          <div className="hero-search-wrap">
            <div className="hero-search" role="search">
              <SearchIcon size={21} className="hero-search-icon" />
              <input
                ref={searchRef}
                id="feed-search"
                type="search"
                value={query}
                onChange={(event) => {
                  onQueryChange(event.target.value);
                  setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                onBlur={() => setOpen(false)}
                onKeyDown={onSearchKeyDown}
                placeholder="Search items, venues, or areas…"
                aria-label="Search lost and found items, venues or areas"
                className="hero-search-input"
                autoComplete="off"
                enterKeyHint="search"
                role="combobox"
                aria-expanded={open}
                aria-controls="hero-search-suggestions"
                aria-autocomplete="list"
                aria-activedescendant={
                  open && activeIndex >= 0 ? `hero-suggestion-${activeIndex}` : undefined
                }
              />
              {query ? (
                <button
                  type="button"
                  className="hero-search-clear"
                  onClick={() => {
                    onQueryChange("");
                    setOpen(true);
                    searchRef.current?.focus();
                  }}
                  aria-label="Clear search"
                >
                  <XIcon size={16} />
                </button>
              ) : (
                <kbd className="hero-search-kbd" aria-hidden="true">
                  /
                </kbd>
              )}
            </div>

            {open && (
              <div className="search-suggest" onMouseDown={(event) => event.preventDefault()}>
                {suggestions.length > 0 ? (
                  <ul id="hero-search-suggestions" className="search-suggest-list" role="listbox">
                    {suggestions.map((suggestion, index) => {
                      const Icon = suggestion.Icon;
                      return (
                        <li
                          key={suggestion.key}
                          id={`hero-suggestion-${index}`}
                          role="option"
                          aria-selected={activeIndex === index}
                        >
                          <button
                            type="button"
                            className={cn(
                              "search-suggest-item",
                              activeIndex === index && "is-active",
                            )}
                            tabIndex={-1}
                            onMouseEnter={() => setActiveIndex(index)}
                            onClick={() => choose(suggestion)}
                          >
                            <span className="search-suggest-icon">
                              <Icon size={16} />
                            </span>
                            <span className="search-suggest-text">
                              <span className="search-suggest-label">{suggestion.label}</span>
                              <span className="search-suggest-meta">{suggestion.meta}</span>
                            </span>
                            <span className="search-suggest-kind">{suggestion.kind}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="search-suggest-empty">
                    No matches for &ldquo;{query.trim()}&rdquo;. Try a venue, item or area.
                  </p>
                )}
                <div className="search-suggest-foot" aria-hidden="true">
                  <span>↑↓ to navigate</span>
                  <span>Enter to select</span>
                  <span>Esc to close</span>
                </div>
              </div>
            )}
          </div>

          <div className="hero-try">
            <span className="hero-try-label">Popular:</span>
            {SUGGESTIONS.map((term) => (
              <button
                key={term}
                type="button"
                className={cn("try-chip", query.trim().toLowerCase() === term.toLowerCase() && "is-active")}
                onClick={() => onQueryChange(query.trim().toLowerCase() === term.toLowerCase() ? "" : term)}
              >
                {term}
              </button>
            ))}
          </div>

          <div className="hero-stats" role="group" aria-label="Live listing stats">
            <div className="hero-stat">
              <strong>{stats.all}</strong>
              <span>Live listings</span>
            </div>
            <div className="hero-stat">
              <strong className="is-lost">{stats.lost}</strong>
              <span>Lost</span>
            </div>
            <div className="hero-stat">
              <strong className="is-found">{stats.found}</strong>
              <span>Found</span>
            </div>
            <button type="button" className="hero-cta" onClick={onReport}>
              <PlusIcon size={17} />
              Report an item
            </button>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="hv-stage">
            <div className="hv-card hv-card--back">
              <img src="/demo/wallet.svg" alt="" />
            </div>
            <div className="hv-card hv-card--front">
              <div className="hv-media">
                <img src="/demo/student-id.svg" alt="" />
                <span className="badge badge--found hv-badge">
                  <CheckIcon size={13} />
                  Found
                </span>
              </div>
              <div className="hv-body">
                <strong>Student ID Card</strong>
                <span>
                  <PinIcon size={13} />
                  Herat University · 1h ago
                </span>
              </div>
            </div>
            <div className="hv-card hv-card--peek">
              <img src="/demo/earbuds.svg" alt="" />
            </div>
            <div className="hv-pill hv-pill--top">
              <span className="hv-pill-icon hv-pill-icon--lost">
                <SearchXIcon size={15} />
              </span>
              <span>
                <strong>Wallet handed in</strong>
                <small>Hospital reception · 3h ago</small>
              </span>
            </div>
            <div className="hv-pill hv-pill--bottom">
              <span className="hv-pill-icon hv-pill-icon--amber">
                <SparkleIcon size={15} />
              </span>
              <span>
                <strong>One live board per venue</strong>
                <small>Campus, hospital, office or event</small>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
