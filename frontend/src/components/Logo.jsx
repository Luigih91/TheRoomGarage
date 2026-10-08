import { Link } from "react-router-dom";

export function LogoMark({ size = 38 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      data-testid="logo-mark"
    >
      <rect width="64" height="64" rx="12" fill="#0F1115" stroke="rgba(255,255,255,0.14)" />
      <path d="M8 46 L56 14 L56 22 L8 54 Z" fill="#EF4444" />
      <path d="M8 56 L56 28 L56 34 L8 62 Z" fill="#EF4444" opacity="0.45" />
      <text
        x="10"
        y="36"
        fontFamily="'Barlow Condensed', sans-serif"
        fontWeight="800"
        fontSize="21"
        fill="#F4F4F6"
        letterSpacing="1"
      >
        TRG
      </text>
    </svg>
  );
}

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3 shrink-0" data-testid="brand-logo">
      <LogoMark />
      <span className="leading-none">
        <span className="block font-display text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-zinc-50">
          The Room Garage
        </span>
        <span className="block font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.3em] text-red-500 mt-1">
          Magazine · CLDIVULGO
        </span>
      </span>
    </Link>
  );
}
