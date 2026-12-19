"use client";

import type { RefObject } from "react";
import { CheckIcon, PinIcon, PlusIcon, SearchIcon, SearchXIcon, SparkleIcon, XIcon } from "./icons";
import { cn } from "@/lib/utils";

interface HeroProps {
  stats: { all: number; lost: number; found: number };
  query: string;
  onQueryChange: (value: string) => void;
  onReport: () => void;
  searchRef: RefObject<HTMLInputElement | null>;
}

const SUGGESTIONS = ["Wallet", "ID card", "Keys", "Earbuds"];

export default function Hero({ stats, query, onQueryChange, onReport, searchRef }: HeroProps) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="hero-orb hero-orb--amber" aria-hidden="true" />
      <div className="hero-orb hero-orb--emerald" aria-hidden="true" />
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="hero-eyebrow">
            <span className="pulse-dot" />
            Live in Herat · Built for the world
          </span>
          <h1 id="hero-title" className="hero-title">
            Lost something?
            <br />
            <span className="hero-accent">Find it faster.</span>
          </h1>
          <p className="hero-sub">
            The fastest way to reunite lost items with their owners in Herat. Report in under a minute — no
            account, no app download, no fees.
          </p>

          <div className="hero-search" role="search">
            <SearchIcon size={21} className="hero-search-icon" />
            <input
              ref={searchRef}
              id="feed-search"
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search items, descriptions or areas…"
              aria-label="Search lost and found items"
              className="hero-search-input"
              autoComplete="off"
              enterKeyHint="search"
            />
            {query ? (
              <button
                type="button"
                className="hero-search-clear"
                onClick={() => onQueryChange("")}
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
                <strong>University Student ID Card</strong>
                <span>
                  <PinIcon size={13} />
                  Herat University · 5h ago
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
                <strong>Wallet just reported</strong>
                <small>Near Herat Citadel · 2h ago</small>
              </span>
            </div>
            <div className="hv-pill hv-pill--bottom">
              <span className="hv-pill-icon hv-pill-icon--amber">
                <SparkleIcon size={15} />
              </span>
              <span>
                <strong>Neighbours helping neighbours</strong>
                <small>Herat · one community feed</small>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
