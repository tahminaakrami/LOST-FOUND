import { HandHeartIcon, MegaphoneIcon, SearchIcon } from "./icons";

const STEPS = [
  {
    number: "01",
    title: "Report it",
    text: "Describe what you lost or found, add the area and an optional photo. It takes less than a minute.",
    Icon: MegaphoneIcon,
    tone: "amber",
  },
  {
    number: "02",
    title: "Find a match",
    text: "Search the live feed or scan the latest lost and found posts around Herat.",
    Icon: SearchIcon,
    tone: "navy",
  },
  {
    number: "03",
    title: "Connect & recover",
    text: "Tap Contact / Claim, send a quick message and arrange a safe handover in a public place.",
    Icon: HandHeartIcon,
    tone: "emerald",
  },
];

export default function HowItWorks() {
  return (
    <section className="how" id="how-it-works" aria-labelledby="how-title">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">How FINDIT works</span>
          <h2 id="how-title">Three steps from lost to found.</h2>
          <p>No sign-up, no fees, no complicated process. Just neighbours helping neighbours.</p>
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
      </div>
    </section>
  );
}
