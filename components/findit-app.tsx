"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEMO_COUNTS } from "@/lib/demo-data";
import { fetchItems, postItem } from "@/lib/api";
import type { CategoryFilter, FilterTab, Item, ItemDraft, VenueFilter } from "@/lib/types";
import ContactModal from "./contact-modal";
import FilterBar from "./filter-bar";
import Hero from "./hero";
import HowItWorks from "./how-it-works";
import { ArrowUpDownIcon, CheckIcon, InboxIcon, PlusIcon, XIcon } from "./icons";
import ItemCard from "./item-card";
import ReportModal from "./report-modal";
import SiteHeader from "./site-header";
import SiteFooter, { CtaBand } from "./site-footer";

type SortOrder = "newest" | "oldest";

interface ToastState {
  id: number;
  message: string;
}

function FeedLoading() {
  return (
    <div className="feed-loading" role="status" aria-live="polite">
      <span className="spinner spinner--lg" aria-hidden="true" />
      <p>Loading the latest items…</p>
    </div>
  );
}

function FeedError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="feed-error" role="alert">
      <span className="empty-icon">
        <InboxIcon size={30} />
      </span>
      <h3>We couldn&apos;t load the feed</h3>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

export default function FindItApp() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<FilterTab>("all");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [venue, setVenue] = useState<VenueFilter>("all");
  const [sort, setSort] = useState<SortOrder>("newest");
  const [reportOpen, setReportOpen] = useState(false);
  const [contactItem, setContactItem] = useState<Item | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoadError(null);
    fetchItems(controller.signal)
      .then((next) => {
        if (controller.signal.aborted) return;
        setItems(next);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setLoadError(
          error instanceof Error ? error.message : "Please check your connection and try again.",
        );
      });
    return () => controller.abort();
  }, [reloadKey]);

  useEffect(() => {
    let cancelled = false;
    let controller: AbortController | null = null;

    async function refresh() {
      if (document.visibilityState === "hidden") return;
      controller?.abort();
      const current = new AbortController();
      controller = current;
      try {
        const next = await fetchItems(current.signal);
        if (cancelled) return;
        setItems(next);
        setLoadError(null);
      } catch {
      } finally {
        if (controller === current) controller = null;
      }
    }

    const timer = window.setInterval(refresh, 10000);

    function onFocus() {
      void refresh();
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") void refresh();
    }

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      controller?.abort();
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!highlightId) return;
    const timer = window.setTimeout(() => setHighlightId(null), 4200);
    return () => window.clearTimeout(timer);
  }, [highlightId]);

  const modalOpen = reportOpen || contactItem !== null;

  useEffect(() => {
    if (!modalOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [modalOpen]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (modalOpen) return;
      const target = event.target as HTMLElement | null;
      const typing =
        target !== null &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (typing) return;
      if (event.key === "/" || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) {
        event.preventDefault();
        searchRef.current?.focus({ preventScroll: true });
        searchRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  const stats = useMemo(() => {
    if (!items) return DEMO_COUNTS;
    return {
      all: items.length,
      lost: items.filter((item) => item.status === "lost").length,
      found: items.filter((item) => item.status === "found").length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    if (!items) return [];
    const needle = query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (tab !== "all" && item.status !== tab) return false;
      if (category !== "all" && item.category !== category) return false;
      if (venue !== "all" && item.venue !== venue) return false;
      if (!needle) return true;
      return (
        item.title.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle) ||
        item.location.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle) ||
        item.venue.toLowerCase().includes(needle)
      );
    });
    return list.sort((a, b) => (sort === "newest" ? b.createdAt - a.createdAt : a.createdAt - b.createdAt));
  }, [items, query, tab, category, venue, sort]);

  const hasActiveFilters = query.trim() !== "" || tab !== "all" || category !== "all" || venue !== "all";

  function clearFilters() {
    setQuery("");
    setTab("all");
    setCategory("all");
    setVenue("all");
  }

  function openReport() {
    setToast(null);
    setReportOpen(true);
  }

  function openContact(item: Item) {
    setToast(null);
    setContactItem(item);
  }

  function retryFeed() {
    setItems(null);
    setLoadError(null);
    setReloadKey((key) => key + 1);
  }

  async function handleCreate(draft: ItemDraft) {
    const item = await postItem(draft);
    setItems((prev) => {
      const base = prev ?? [];
      return [item, ...base.filter((entry) => entry.id !== item.id)].sort(
        (a, b) => b.createdAt - a.createdAt,
      );
    });
    setReportOpen(false);
    setTab("all");
    setCategory("all");
    setVenue("all");
    setQuery("");
    setSort("newest");
    setHighlightId(item.id);
    showToast(`Your ${item.status} item is live — it's at the top of the feed.`);
    window.setTimeout(() => {
      document.getElementById("feed")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

  const trimmedQuery = query.trim();
  const summaryParts = [`${filtered.length} ${filtered.length === 1 ? "item" : "items"}`];
  if (trimmedQuery) summaryParts.push(`matching “${trimmedQuery}”`);
  if (tab !== "all") summaryParts.push(tab === "lost" ? "· Lost" : "· Found");
  if (category !== "all") summaryParts.push(`· ${category}`);
  if (venue !== "all") summaryParts.push(`· ${venue}`);
  const summary =
    items === null
      ? loadError
        ? "The feed is temporarily unavailable."
        : "Loading the latest items…"
      : summaryParts.join(" ");

  return (
    <div id="top" className="app">
      <a className="skip-link" href="#feed">
        Skip to the feed
      </a>
      <SiteHeader onReport={openReport} />

      <main>
        <Hero
          stats={stats}
          items={items ?? []}
          query={query}
          onQueryChange={setQuery}
          onReport={openReport}
          searchRef={searchRef}
        />

        <FilterBar
          tab={tab}
          category={category}
          venue={venue}
          counts={stats}
          onTabChange={setTab}
          onCategoryChange={setCategory}
          onVenueChange={setVenue}
        />

        <section className="feed" id="feed" aria-labelledby="feed-title">
          <div className="container">
            <div className="feed-head">
              <div>
                <h2 id="feed-title" className="feed-title">
                  Live venue board
                </h2>
                <p className="feed-sub" aria-live="polite">
                  {summary}
                </p>
              </div>
              <button
                type="button"
                className="sort-btn"
                onClick={() => setSort((prev) => (prev === "newest" ? "oldest" : "newest"))}
                aria-label={`Sorted by ${sort === "newest" ? "newest" : "oldest"} first. Switch to ${
                  sort === "newest" ? "oldest" : "newest"
                } first.`}
              >
                <ArrowUpDownIcon size={15} />
                {sort === "newest" ? "Newest first" : "Oldest first"}
              </button>
            </div>

            {items === null ? (
              loadError ? (
                <FeedError message={loadError} onRetry={retryFeed} />
              ) : (
                <FeedLoading />
              )
            ) : filtered.length > 0 ? (
              <div className="feed-grid">
                {filtered.map((item, index) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    index={index}
                    highlighted={highlightId === item.id}
                    onContact={openContact}
                  />
                ))}
              </div>
            ) : (
              <div className="empty" role="status">
                <span className="empty-icon">
                  <InboxIcon size={30} />
                </span>
                <h3>{hasActiveFilters ? "No items match your search" : "No items yet"}</h3>
                <p>
                  {hasActiveFilters
                    ? "Try a different keyword or venue, or clear the filters to see everything on the board."
                    : "Be the first to report a lost or found item at your venue."}
                </p>
                <div className="empty-actions">
                  {hasActiveFilters && (
                    <button type="button" className="btn btn-outline" onClick={clearFilters}>
                      <XIcon size={16} />
                      Clear filters
                    </button>
                  )}
                  <button type="button" className="btn btn-primary" onClick={openReport}>
                    <PlusIcon size={18} />
                    Report Item
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        <HowItWorks />

        <div className="container cta-wrap">
          <CtaBand onReport={openReport} />
        </div>
      </main>

      <SiteFooter />

      {reportOpen && <ReportModal onClose={() => setReportOpen(false)} onSubmit={handleCreate} />}

      {contactItem && <ContactModal item={contactItem} onClose={() => setContactItem(null)} />}

      {toast && (
        <div key={toast.id} className="toast" role="status" aria-live="polite">
          <span className="toast-icon">
            <CheckIcon size={14} />
          </span>
          <span>{toast.message}</span>
          <button type="button" className="toast-close" onClick={() => setToast(null)} aria-label="Dismiss notification">
            <XIcon size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
