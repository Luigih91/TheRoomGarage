import { useLanguage } from "../i18n/LanguageContext";

export function Ticker({ items }) {
  const { pick } = useLanguage();
  const row = [...items, ...items, ...items];
  return (
    <div
      data-testid="editorial-marquee-ticker"
      className="overflow-hidden border-b border-white/10 bg-surface"
      aria-hidden="true"
    >
      <div className="flex w-max whitespace-nowrap animate-marquee py-2.5">
        {row.map((item, i) => (
          <span
            key={i}
            className="mx-8 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500"
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
            {pick(item)}
          </span>
        ))}
      </div>
    </div>
  );
}
