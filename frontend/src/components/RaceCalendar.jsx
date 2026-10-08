import { useEffect, useState } from "react";
import { Reveal } from "./Reveal";
import { useLanguage } from "../i18n/LanguageContext";

function pad(n) {
  return String(n).padStart(2, "0");
}

export function RaceCalendar({ events }) {
  const { t, pick, lang } = useLanguage();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const upcoming = [...events]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .filter((e) => new Date(e.date).getTime() > now - 86400000);
  const next = upcoming.find((e) => new Date(e.date).getTime() > now) ?? upcoming[0];
  if (!next) return null;

  const diff = Math.max(0, new Date(next.date).getTime() - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);

  const fmtDate = (iso) =>
    new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", {
      day: "numeric",
      month: "short",
    }).format(new Date(iso));

  const cells = [
    { v: pad(days), l: t("calDays"), id: "days" },
    { v: pad(hours), l: t("calHours"), id: "hours" },
    { v: pad(mins), l: t("calMin"), id: "mins" },
    { v: pad(secs), l: t("calSec"), id: "secs" },
  ];

  return (
    <section data-testid="race-calendar-strip" className="border-b border-white/10 bg-surface px-6 sm:px-10 lg:px-14 py-12 lg:py-16">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold">{t("calEyebrow")}</p>
      </Reveal>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <Reveal delay={0.05}>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="calendar-next-race-name">
            {pick(next.name)}
          </h2>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.25em] text-zinc-500" data-testid="calendar-next-race-circuit">
            {next.circuit} · {t("calRound")} {next.round}
          </p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-600">{t("calNote")}</p>
          <div className="mt-6 grid grid-cols-4 max-w-md border border-white/10 divide-x divide-white/10" data-testid="race-countdown">
            {cells.map((c) => (
              <div key={c.id} className="px-3 py-4 text-center" data-testid={`countdown-${c.id}`}>
                <span className="block font-mono text-2xl sm:text-3xl font-semibold text-zinc-50 tabular-nums">{c.v}</span>
                <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.25em] text-red-500">{c.l}</span>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.12}>
          <ol className="divide-y divide-white/5 border-y border-white/10">
            {upcoming.slice(0, 6).map((e) => {
              const isNext = e.round === next.round;
              return (
                <li
                  key={e.round}
                  data-testid={`calendar-event-row-${e.round}`}
                  className={`flex items-center justify-between gap-4 px-2 py-3.5 ${isNext ? "bg-red-500/5" : ""}`}
                >
                  <span className="flex items-center gap-4 min-w-0">
                    <span className={`font-mono text-[10px] tracking-[0.2em] ${isNext ? "text-red-500" : "text-zinc-600"}`}>
                      R{pad(e.round)}
                    </span>
                    <span className="min-w-0">
                      <span className={`block truncate font-display text-lg font-bold uppercase tracking-tight ${isNext ? "text-zinc-50" : "text-zinc-300"}`}>
                        {pick(e.name)}
                      </span>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-500">{e.circuit}</span>
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-xs uppercase tracking-[0.15em] text-telemetry">{fmtDate(e.date)}</span>
                </li>
              );
            })}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
