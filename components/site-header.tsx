"use client";

import { Brand } from "./brand";
import { PinIcon, PlusIcon } from "./icons";

interface SiteHeaderProps {
  onReport: () => void;
}

export default function SiteHeader({ onReport }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          href="#top"
          className="brand-link"
          aria-label="FINDIT — back to top"
          onClick={(event) => {
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <Brand />
        </a>
        <div className="header-actions">
          <span className="header-loc">
            <PinIcon size={15} />
            Herat, Afghanistan
          </span>
          <button type="button" className="btn btn-primary header-cta" onClick={onReport}>
            <PlusIcon size={18} />
            Report Item
          </button>
        </div>
      </div>
    </header>
  );
}
