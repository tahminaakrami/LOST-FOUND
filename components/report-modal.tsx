"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import {
  CATEGORIES,
  ITEM_LIMITS,
  VENUES,
  type Category,
  type ItemDraft,
  type ItemStatus,
  type Venue,
} from "@/lib/types";
import { ApiError } from "@/lib/api";
import { cn, fileToOptimizedDataUrl } from "@/lib/utils";
import {
  ArrowRightIcon,
  CATEGORY_ICONS,
  CheckIcon,
  HandHeartIcon,
  ImageIcon,
  SearchXIcon,
  TrashIcon,
  VENUE_ICONS,
  XIcon,
} from "./icons";

export type NewItemDraft = ItemDraft;

interface ReportModalProps {
  onClose: () => void;
  onSubmit: (draft: ItemDraft) => Promise<void>;
}

interface FormState {
  status: ItemStatus;
  title: string;
  category: Category | "";
  venue: Venue | "";
  location: string;
  description: string;
  contact: string;
  image: string | null;
}

type ErrorKey = "title" | "category" | "venue" | "location" | "description" | "contact" | "image";
type FormErrors = Partial<Record<ErrorKey, string>>;

const MAX_DESCRIPTION = ITEM_LIMITS.descriptionMax;
const ERROR_KEYS: ErrorKey[] = [
  "title",
  "category",
  "venue",
  "location",
  "description",
  "contact",
  "image",
];

function isErrorKey(value: string): value is ErrorKey {
  return ERROR_KEYS.includes(value as ErrorKey);
}

const INITIAL_FORM: FormState = {
  status: "lost",
  title: "",
  category: "",
  venue: "",
  location: "",
  description: "",
  contact: "",
  image: null,
};

export default function ReportModal({ onClose, onSubmit }: ReportModalProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, submitting]);

  function update<K extends keyof FormState>(key: K, value: FormState[K], errorKey?: ErrorKey) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (submitError) setSubmitError(null);
    if (errorKey && errors[errorKey]) {
      setErrors((prev) => ({ ...prev, [errorKey]: undefined }));
    }
  }

  async function handleFile(file: File | null | undefined) {
    if (!file) return;
    setErrors((prev) => ({ ...prev, image: undefined }));
    setProcessing(true);
    try {
      const dataUrl = await fileToOptimizedDataUrl(file);
      setForm((prev) => ({ ...prev, image: dataUrl }));
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        image: error instanceof Error ? error.message : "We couldn't load that image. Please try another one.",
      }));
    } finally {
      setProcessing(false);
    }
  }

  function onFileInput(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    void handleFile(file);
    event.target.value = "";
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    void handleFile(event.dataTransfer.files?.[0]);
  }

  function removeImage() {
    update("image", null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (processing || submitting) return;

    const title = form.title.trim();
    const location = form.location.trim();
    const description = form.description.trim();
    const contact = form.contact.trim();
    const nextErrors: FormErrors = {};

    if (title.length < ITEM_LIMITS.titleMin || title.length > ITEM_LIMITS.titleMax) {
      nextErrors.title = "Give your item a short, clear title.";
    }
    if (!form.category) nextErrors.category = "Pick the category that fits best.";
    if (!form.venue) nextErrors.venue = "Choose the venue or institution.";
    if (location.length < ITEM_LIMITS.locationMin || location.length > ITEM_LIMITS.locationMax) {
      nextErrors.location = "Tell people which room, desk or area it was lost or found in.";
    }
    if (description.length < ITEM_LIMITS.descriptionMin || description.length > ITEM_LIMITS.descriptionMax) {
      nextErrors.description = "Add a few details so the right person can recognise it.";
    }
    if (contact.length < ITEM_LIMITS.contactMin || contact.length > ITEM_LIMITS.contactMax) {
      nextErrors.contact = "Add a phone number or WhatsApp so people can reach you.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      requestAnimationFrame(() => {
        dialogRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    setSubmitError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        status: form.status,
        title,
        category: form.category as Category,
        venue: form.venue as Venue,
        location,
        description,
        contact,
        image: form.image,
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmitError(error.message);
        if (error.fields) {
          const fieldErrors: FormErrors = {};
          for (const [key, message] of Object.entries(error.fields)) {
            if (isErrorKey(key)) fieldErrors[key] = message;
          }
          if (Object.keys(fieldErrors).length > 0) {
            setErrors((prev) => ({ ...prev, ...fieldErrors }));
          }
        }
      } else {
        setSubmitError("We couldn't post your item. Please check your connection and try again.");
      }
      requestAnimationFrame(() => {
        dialogRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
    } finally {
      setSubmitting(false);
    }
  }

  const isLost = form.status === "lost";

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="modal report-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
        aria-busy={submitting}
        tabIndex={-1}
      >
        <div className="modal-head">
          <div>
            <h2 id="report-modal-title" className="modal-title">
              Report an item
            </h2>
            <p className="modal-sub">Add it to your venue&apos;s live board in under a minute.</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close report form"
          >
            <XIcon size={20} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="field">
              <span className="field-label" id="status-label">
                What happened?
              </span>
              <div className="status-options" role="group" aria-labelledby="status-label">
                <button
                  type="button"
                  className={cn("status-option status-option--lost", isLost && "is-active")}
                  aria-pressed={isLost}
                  onClick={() => update("status", "lost")}
                >
                  <span className="status-option-icon">
                    <SearchXIcon size={22} />
                  </span>
                  <span className="status-option-text">
                    <strong>I Lost Something</strong>
                    <small>Ask the community for help</small>
                  </span>
                  <span className="status-option-check" aria-hidden="true">
                    {isLost && <CheckIcon size={13} />}
                  </span>
                </button>
                <button
                  type="button"
                  className={cn("status-option status-option--found", !isLost && "is-active")}
                  aria-pressed={!isLost}
                  onClick={() => update("status", "found")}
                >
                  <span className="status-option-icon">
                    <HandHeartIcon size={22} />
                  </span>
                  <span className="status-option-text">
                    <strong>I Found Something</strong>
                    <small>Help return it to its owner</small>
                  </span>
                  <span className="status-option-check" aria-hidden="true">
                    {!isLost && <CheckIcon size={13} />}
                  </span>
                </button>
              </div>
            </div>

            <div className="form-grid">
              <div className="field field--full">
                <label className="field-label" htmlFor="report-title">
                  Item title
                </label>
                <input
                  id="report-title"
                  type="text"
                  className={cn("input", errors.title && "has-error")}
                  placeholder={isLost ? "e.g. Black backpack with laptop" : "e.g. Set of house keys"}
                  value={form.title}
                  maxLength={ITEM_LIMITS.titleMax}
                  onChange={(event) => update("title", event.target.value, "title")}
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={errors.title ? "err-title" : undefined}
                />
                {errors.title && (
                  <p className="field-error" id="err-title" role="alert">
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="field field--full">
                <span className="field-label" id="category-label">
                  Category
                </span>
                <div
                  className={cn("chip-select", errors.category && "has-error")}
                  role="group"
                  aria-labelledby="category-label"
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? "err-category" : undefined}
                  tabIndex={-1}
                >
                  {CATEGORIES.map((category) => {
                    const Icon = CATEGORY_ICONS[category];
                    const active = form.category === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        className={cn("select-chip", active && "is-active")}
                        aria-pressed={active}
                        onClick={() => update("category", category, "category")}
                      >
                        <Icon size={15} />
                        {category}
                      </button>
                    );
                  })}
                </div>
                {errors.category && (
                  <p className="field-error" id="err-category" role="alert">
                    {errors.category}
                  </p>
                )}
              </div>

              <div className="field field--full">
                <span className="field-label" id="venue-label">
                  Venue / Institution
                </span>
                <div
                  className={cn("chip-select", errors.venue && "has-error")}
                  role="group"
                  aria-labelledby="venue-label"
                  aria-invalid={Boolean(errors.venue)}
                  aria-describedby={errors.venue ? "err-venue" : undefined}
                  tabIndex={-1}
                >
                  {VENUES.map((venue) => {
                    const Icon = VENUE_ICONS[venue];
                    const active = form.venue === venue;
                    return (
                      <button
                        key={venue}
                        type="button"
                        className={cn("select-chip", active && "is-active")}
                        aria-pressed={active}
                        onClick={() => update("venue", venue, "venue")}
                      >
                        <Icon size={15} />
                        {venue}
                      </button>
                    );
                  })}
                </div>
                {errors.venue && (
                  <p className="field-error" id="err-venue" role="alert">
                    {errors.venue}
                  </p>
                )}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="report-location">
                  Room / Area
                </label>
                <input
                  id="report-location"
                  type="text"
                  className={cn("input", errors.location && "has-error")}
                  placeholder="e.g. Library, 2nd floor, Gate 2"
                  value={form.location}
                  maxLength={ITEM_LIMITS.locationMax}
                  onChange={(event) => update("location", event.target.value, "location")}
                  aria-invalid={Boolean(errors.location)}
                  aria-describedby={errors.location ? "err-location" : undefined}
                />
                {errors.location && (
                  <p className="field-error" id="err-location" role="alert">
                    {errors.location}
                  </p>
                )}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="report-contact">
                  Contact <span className="field-optional">WhatsApp / Phone</span>
                </label>
                <input
                  id="report-contact"
                  type="text"
                  inputMode="tel"
                  autoComplete="tel"
                  className={cn("input", errors.contact && "has-error")}
                  placeholder="+93 79 000 0000"
                  value={form.contact}
                  maxLength={ITEM_LIMITS.contactMax}
                  onChange={(event) => update("contact", event.target.value, "contact")}
                  aria-invalid={Boolean(errors.contact)}
                  aria-describedby={errors.contact ? "err-contact" : "hint-contact"}
                />
                {errors.contact ? (
                  <p className="field-error" id="err-contact" role="alert">
                    {errors.contact}
                  </p>
                ) : (
                  <p className="field-hint" id="hint-contact">
                    Only revealed when someone taps Contact / Claim.
                  </p>
                )}
              </div>

              <div className="field field--full">
                <label className="field-label" htmlFor="report-description">
                  Description
                </label>
                <textarea
                  id="report-description"
                  className={cn("textarea", errors.description && "has-error")}
                  placeholder="Colour, brand, distinguishing marks, what was inside, and when you last saw it…"
                  rows={4}
                  value={form.description}
                  maxLength={MAX_DESCRIPTION}
                  onChange={(event) => update("description", event.target.value, "description")}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={errors.description ? "err-description" : undefined}
                />
                <div className="field-meta">
                  {errors.description ? (
                    <p className="field-error" id="err-description" role="alert">
                      {errors.description}
                    </p>
                  ) : (
                    <span />
                  )}
                  <span className="char-count">
                    {form.description.length}/{MAX_DESCRIPTION}
                  </span>
                </div>
              </div>

              <div className="field field--full">
                <label className="field-label" htmlFor="report-image">
                  Photo <span className="field-optional">optional</span>
                </label>
                {form.image ? (
                  <div className="image-preview">
                    <img src={form.image} alt="Preview of the photo you selected" />
                    <button type="button" className="image-remove" onClick={removeImage}>
                      <TrashIcon size={15} />
                      Remove photo
                    </button>
                  </div>
                ) : (
                  <label
                    className={cn("dropzone", dragging && "is-dragging", errors.image && "has-error")}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={onDrop}
                  >
                    <input
                      ref={fileInputRef}
                      id="report-image"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                      className="sr-only"
                      onChange={onFileInput}
                      aria-invalid={Boolean(errors.image)}
                      aria-describedby={errors.image ? "err-image" : undefined}
                    />
                    <span className="dropzone-icon">
                      {processing ? <span className="spinner" aria-hidden="true" /> : <ImageIcon size={22} />}
                    </span>
                    <span className="dropzone-title">
                      {processing ? "Preparing your photo…" : "Tap to upload a photo"}
                    </span>
                    <span className="dropzone-hint">or drag and drop · JPG, PNG or WebP · up to 10 MB</span>
                  </label>
                )}
                {errors.image && (
                  <p className="field-error" id="err-image" role="alert">
                    {errors.image}
                  </p>
                )}
              </div>
            </div>
          </div>

          {submitError && (
            <div className="form-alert" role="alert">
              {submitError}
            </div>
          )}

          <div className="modal-foot">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-grow"
              disabled={processing || submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner spinner--button" aria-hidden="true" />
                  Posting…
                </>
              ) : processing ? (
                "One moment…"
              ) : (
                <>
                  Post {isLost ? "lost" : "found"} item
                  <ArrowRightIcon size={18} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
