"use client";

import { useEffect, useRef, useState } from "react";
import { CATEGORY_META, type Item } from "@/lib/types";
import { buildTelUrl, buildWhatsAppUrl, cn, copyText, formatRelativeTime } from "@/lib/utils";
import {
  CATEGORY_ICONS,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  PhoneIcon,
  PinIcon,
  SearchXIcon,
  ShieldIcon,
  VENUE_ICONS,
  WhatsAppIcon,
  XIcon,
} from "./icons";

interface ContactModalProps {
  item: Item;
  onClose: () => void;
}

function buildDefaultMessage(item: Item): string {
  if (item.status === "lost") {
    return `Hi! I saw your lost "${item.title}" on FINDIT (${item.location}). I think I may have found it — could you describe it so I can confirm it's yours?`;
  }
  return `Hi! I think the "${item.title}" you found on FINDIT is mine. I can describe it to confirm — when and where can I collect it?`;
}

export default function ContactModal({ item, onClose }: ContactModalProps) {
  const [message, setMessage] = useState(() => buildDefaultMessage(item));
  const [copied, setCopied] = useState<"contact" | "message" | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const isLost = item.status === "lost";
  const CategoryIcon = CATEGORY_ICONS[item.category] ?? CATEGORY_ICONS.Other;
  const VenueIcon = VENUE_ICONS[item.venue] ?? VENUE_ICONS["Public / Other"];
  const slug = CATEGORY_META[item.category]?.slug ?? "other";
  const whatsappUrl = buildWhatsAppUrl(item.contact, message.trim() || buildDefaultMessage(item));
  const telUrl = buildTelUrl(item.contact);

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  async function handleCopy(kind: "contact" | "message") {
    const text = kind === "contact" ? item.contact : message.trim();
    if (!text) return;
    const ok = await copyText(text);
    if (!ok) {
      setCopyError("Your browser blocked copying — please select and copy the text manually.");
      return;
    }
    setCopyError(null);
    setCopied(kind);
    window.setTimeout(() => setCopied((current) => (current === kind ? null : current)), 2200);
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="modal contact-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        tabIndex={-1}
      >
        <div className="modal-head">
          <div className="contact-head-copy">
            <span className={cn("badge", isLost ? "badge--lost" : "badge--found")}>
              {isLost ? <SearchXIcon size={13} /> : <CheckIcon size={13} />}
              {isLost ? "Lost item" : "Found item"}
            </span>
            <h2 id="contact-modal-title" className="modal-title">
              {item.title}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close contact details">
            <XIcon size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="contact-item">
            <div className={cn("contact-thumb", `card-media--${slug}`)}>
              {item.image ? (
                <img src={item.image} alt="" />
              ) : (
                <CategoryIcon size={26} />
              )}
            </div>
            <div className="contact-item-meta">
              <span className="contact-item-title">{item.category}</span>
              <span className="contact-item-line">
                <VenueIcon size={14} />
                {item.venue}
              </span>
              <span className="contact-item-line">
                <PinIcon size={14} />
                {item.location}
              </span>
              <span className="contact-item-line">
                <ClockIcon size={14} />
                Listed {formatRelativeTime(item.createdAt).toLowerCase()}
              </span>
            </div>
          </div>

          <div className="contact-card">
            <span className="contact-card-label">
              {isLost ? "Contact the owner" : "Contact the finder"}
            </span>
            <div className="contact-card-row">
              <span className="contact-card-value">{item.contact}</span>
              <button
                type="button"
                className={cn("copy-btn", copied === "contact" && "is-copied")}
                onClick={() => handleCopy("contact")}
                aria-label="Copy contact info"
              >
                {copied === "contact" ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
                {copied === "contact" ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="contact-card-hint">Shared by the person who posted this item.</p>
          </div>

          <div className="field">
            <div className="message-label-row">
              <label className="field-label" htmlFor="quick-message">
                Quick message
              </label>
              <span className="field-hint">Edit it if you like</span>
            </div>
            <textarea
              id="quick-message"
              className="textarea textarea--message"
              rows={4}
              value={message}
              maxLength={420}
              onChange={(event) => setMessage(event.target.value)}
            />
          </div>

          {copyError && (
            <p className="field-error" role="alert">
              {copyError}
            </p>
          )}

          <div className="safety-note">
            <ShieldIcon size={18} />
            <p>
              Meet in a public place during the day. Never send money or share original ID documents before
              you have your item back.
            </p>
          </div>
          <span className="sr-only" role="status">
            {copied === "contact" ? "Contact info copied." : copied === "message" ? "Message copied." : ""}
          </span>
        </div>

        <div className="modal-foot modal-foot--contact">
          <div className="contact-actions">
            {whatsappUrl ? (
              <a
                className="btn btn-whatsapp btn-grow"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon size={18} />
                Message on WhatsApp
              </a>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-grow"
                onClick={() => handleCopy("message")}
              >
                <CopyIcon size={17} />
                Copy message
              </button>
            )}
            {telUrl && (
              <a className="btn btn-outline" href={telUrl}>
                <PhoneIcon size={17} />
                Call
              </a>
            )}
          </div>
          {whatsappUrl && (
            <button
              type="button"
              className={cn("btn btn-ghost btn-block", copied === "message" && "is-copied")}
              onClick={() => handleCopy("message")}
            >
              {copied === "message" ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
              {copied === "message" ? "Message copied" : "Copy message instead"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
