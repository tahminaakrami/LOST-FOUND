import { BuildingIcon, HandHeartIcon, MegaphoneIcon, SearchIcon } from "./icons";

const STEPS = [
  {
    number: "01",
    title: "Log a found item",
    text: "Security, reception or staff describe the item, pick the venue and add the room or desk. It takes seconds — no account needed.",
    Icon: MegaphoneIcon,
    tone: "amber",
  },
  {
    number: "02",
    title: "Owners check the board",
    text: "Students, patients and visitors search their venue's live board or scan every institution's latest posts in one place.",
    Icon: SearchIcon,
    tone: "navy",
  },
  {
    number: "03",
    title: "Verify & hand over",
    text: "Tap Contact / Claim, confirm the details and arrange a safe handover at the front desk, security office or reception.",
    Icon: HandHeartIcon,
    tone: "emerald",
  },
];

const VENUE_TYPES = [
  { label: "Universities", Icon: BuildingIcon },
  { label: "Schools & academies", Icon: BuildingIcon },
  { label: "Hospitals & clinics", Icon: BuildingIcon },
  { label: "Offices & conferences", Icon: BuildingIcon },
];

export default function HowItWorks() {
  return (
    <section className="how" id="how-it-works" aria-labelledby="how-title">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">How FINDIT works for venues</span>
          <h2 id="how-title">One live lost &amp; found board for every venue.</h2>
          <p>
            Built for the front desk, the security office and the people they serve. Staff log found
            items in seconds and owners check the board immediately — no sign-up, no fees.
          </p>
        </div>
        <div className="how-grid">
          {STEPS.map(({ number, title, text, Icon, tone }) => (
            <article key={number} className="how-card">
              <div className="how-card-top">
                <span className={`how-icon how-icon--${tone}`}>
                  <Icon size={22} />
                </span>
                <span className="how-num">{number}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="venue-strip" aria-label="Venues FINDIT is built for">
          <span className="venue-strip-label">Built for</span>
          {VENUE_TYPES.map(({ label, Icon }) => (
            <span key={label} className="venue-strip-item">
              <Icon size={15} />
              {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
