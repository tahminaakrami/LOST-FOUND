import { Brand } from "./brand";
import { PlusIcon, ShieldIcon } from "./icons";

interface CtaBandProps {
  onReport: () => void;
}

export function CtaBand({ onReport }: CtaBandProps) {
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <div className="cta-band-glow" aria-hidden="true" />
      <div className="cta-band-copy">
        <span className="eyebrow eyebrow--light">Your turn to help</span>
        <h2 id="cta-title">Missing something right now?</h2>
        <p>Post it in under a minute — someone in Herat may already have it.</p>
      </div>
      <button type="button" className="btn btn-primary btn-lg" onClick={onReport}>
        <PlusIcon size={20} />
        Report Item
      </button>
    </section>
  );
}

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Brand light markSize={40} />
          <p>
            Reuniting people with what matters. Started in Herat, Afghanistan — designed to scale to every
            city in the world.
          </p>
        </div>
        <div className="footer-col">
          <h4>Explore</h4>
          <a href="#top">Home</a>
          <a href="#feed">Browse the feed</a>
          <a href="#how-it-works">How it works</a>
        </div>
        <div className="footer-col footer-col--safety">
          <h4>Stay safe</h4>
          <p className="footer-note">
            <ShieldIcon size={16} />
            Meet in public places during the day and never send money upfront.
          </p>
          <p className="footer-note">
            <ShieldIcon size={16} />
            Version 1 keeps your posts on this device — no account needed.
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 FINDIT · Version 1</span>
        <span>Made for Herat · Built for the world</span>
      </div>
    </footer>
  );
}
