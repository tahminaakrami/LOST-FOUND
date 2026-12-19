interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 38 }: BrandMarkProps) {
  return (
    <span className="brand-mark" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2.3c-4.1 0-7.4 3.2-7.4 7.2 0 5 6.1 10.1 6.9 10.8a.7.7 0 0 0 .9 0c.9-.7 7-5.8 7-10.8 0-4-3.3-7.2-7.4-7.2Z"
          fill="#0F172A"
        />
        <circle cx="12" cy="9.5" r="2.9" fill="#FDE68A" />
      </svg>
    </span>
  );
}

export function Brand({ light = false, markSize = 38 }: { light?: boolean; markSize?: number }) {
  return (
    <span className={`brand${light ? " brand--light" : ""}`}>
      <BrandMark size={markSize} />
      <span className="brand-name">
        FIND<span>IT</span>
      </span>
    </span>
  );
}
