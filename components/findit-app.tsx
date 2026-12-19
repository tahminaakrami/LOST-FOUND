"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEMO_COUNTS, getDemoItems } from "@/lib/demo-data";
import { loadStoredItems, saveStoredItems } from "@/lib/storage";
import type { CategoryFilter, FilterTab, Item } from "@/lib/types";
import { makeId } from "@/lib/utils";
import ContactModal from "./contact-modal";
import FilterBar from "./filter-bar";
import Hero from "./hero";
import HowItWorks from "./how-it-works";
import { ArrowUpDownIcon, CheckIcon, InboxIcon, PlusIcon, XIcon } from "./icons";
import ItemCard from "./item-card";
import ReportModal, { type NewItemDraft } from "./report-modal";
import SiteHeader from "./site-header";
import SiteFooter, { CtaBand } from "./site-footer";

type SortOrder = "newest" | "oldest";

interface ToastState {
  id: number;
  message: string;
}

function FeedSkeleton() {
  return (
    <div className="feed-grid" aria-hidden="true">
      {[0, 1, 2].map((key) => (
        <div key={key} className="card card--skeleton">
          <div className="skeleton skeleton-media" />
          <div className="card-body">
            <div className="skeleton skeleton-line w-70" />
            <div className="skeleton skeleton-line w-45" />
            <div className="skeleton skeleton-line w-95" />
            <div className="skeleton skeleton-line w-80" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function FindItApp() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<FilterTab>("all");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [sort, setSort] = useState<SortOrder>("newest");
  const [reportOpen, setReportOpen] = useState(false);
  const [contactItem, setContactItem] = useState<Item | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stored = loadStoredItems();
    const merged = [...stored, ...getDemoItems()].sort((a, b) => b.createdAt - a.createdAt);
    setItems(merged);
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
      if (!needle) return true;
      return (
        item.title.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle) ||
        item.location.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle)
      );
    });
    return list.sort((a, b) => (sort === "newest" ? b.createdAt - a.createdAt : a.createdAt - b.createdAt));
  }, [items, query, tab, category, sort]);

  const hasActiveFilters = query.trim() !== "" || tab !== "all" || category !== "all";

  function clearFilters() {
    setQuery("");
    setTab("all");
    setCategory("all");
  }

  function openReport() {
    setToast(null);
    setReportOpen(true);
  }

  function openContact(item: Item) {
    setToast(null);
    setContactItem(item);
  }

  function handleCreate(draft: NewItemDraft) {
    const item: Item = { ...draft, id: makeId(), createdAt: Date.now(), demo: false };
    const base = items ?? getDemoItems();
    const next = [item, ...base];
    setItems(next);
    const saved = saveStoredItems(next.filter((entry) => !entry.demo));
    setReportOpen(false);
    setTab("all");
    setCategory("all");
    setQuery("");
    setSort("newest");
    setHighlightId(item.id);
    showToast(
      saved
        ? `Your ${item.status} item is live — it's at the top of the feed.`
        : "Posted for this visit. Your browser storage is full, so it won't survive a refresh.",
    );
    window.setTimeout(() => {
      document.getElementById("feed")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

  const trimmedQuery = query.trim();
  const summaryParts = [`${filtered.length} ${filtered.length === 1 ? "item" : "items"}`];
  if (trimmedQuery) summaryParts.push(`matching “${trimmedQuery}”`);
  if (tab !== "all") summaryParts.push(tab === "lost" ? "· Lost" : "· Found");
  if (category !== "all") summaryParts.push(`· ${category}`);
  const summary = items === null ? "Loading the latest items…" : summaryParts.join(" ");

  return (
    <div id="top" className="app">
      <a className="skip-link" href="#feed">
        Skip to the feed
      </a>
      <SiteHeader onReport={openReport} />

      <main>
        <Hero
          stats={stats}
          query={query}
          onQueryChange={setQuery}
          onReport={openReport}
          searchRef={searchRef}
        />

        <FilterBar
          tab={tab}
          category={category}
          counts={stats}
          onTabChange={setTab}
          onCategoryChange={setCategory}
        />

        <section className="feed" id="feed" aria-labelledby="feed-title">
          <div className="container">
            <div className="feed-head">
              <div>
                <h2 id="feed-title" className="feed-title">
                  Community feed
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
              <FeedSkeleton />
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
                    ? "Try a different keyword, or clear the filters to see everything in the feed."
                    : "Be the first to report a lost or found item in Herat."}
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
