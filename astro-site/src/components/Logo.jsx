import { Link } from "../lib/navigation";

export function LogoMark({ size = 38 }) {
  return (
    <img
      src="/brand/monogram.webp"
      width={size}
      height={Math.round(size * 214 / 336)}
      alt=""
      data-testid="logo-mark"
    />
  );
}

export function Logo({ className = "w-[100px] sm:w-[120px]" }) {
  return (
    <Link to="/" className={`block shrink-0 ${className}`} data-testid="brand-logo">
      <img
        src="/brand/lockup.webp"
        width={566}
        height={347}
        alt="The Room Garage"
        className="block h-auto w-full"
      />
    </Link>
  );
}
