import { useEffect, useState } from "react";
import { Reveal } from "./Reveal";
import { useLanguage } from "../i18n/LanguageContext";
import { sport } from "../lib/sport";
import { fmtEventDates, SourceLink } from "./ChampionshipPanel";

function pad(n) {
  return String(n).padStart(2, "0");
}

export function RaceCalendar() {
  const { t, pick, lang } = useLanguage();
  const champ = sport.championship("f1");
  const [now, setNow] = useState(() => Date.parse(`${sport.updated}T00:00:00Z`));

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);


  if (!champ) return null;

  const next = champ.events.find(event => event.end >= sport.updated && event.status === "published");
  const seasonRestart = !next && champ.next_season ? champ.next_season.event : null;
  const targetEv = next ?? seasonRestart;
  const last = champ.last_event;
  const today = sport.updated;
  const upcoming = (champ.events || []).filter((e) => e.end >= today).slice(0, 6);

  const target = targetEv ? new Date(`${targetEv.start}T00:00:00`).getTime() : 0;
  const diff = Math.max(0, target - now);
  const cells = [
    { v: pad(Math.floor(diff / 86400000)), l: t("calDays"), id: "days" },
    { v: pad(Math.floor((diff % 86400000) / 3600000)), l: t("calHours"), id: "hours" },
    { v: pad(Math.floor((diff % 3600000) / 60000)), l: t("calMin"), id: "mins" },
    { v: pad(Math.floor((diff % 60000) / 1000)), l: t("calSec"), id: "secs" },
  ];

  return (
    <section data-testid="race-calendar-strip" className="border-b border-white/10 bg-surface px-6 sm:px-10 lg:px-14 py-12 lg:py-16">
      <Reveal>
        <div className="flex flex-wrap items-center gap-4">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-red-400 font-semibold">
            Formula 1 · {t("seasonLabel")} {champ.season}
          </p>
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-400">{t("officialDates")} · {seasonRestart ? champ.next_season?.checkedAt ?? champ.checkedAt : champ.checkedAt}</span>
          <SourceLink source={seasonRestart ? champ.next_season.source : champ.source} testid="calendar-source-link" />
        </div>
      </Reveal>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <Reveal delay={0.05}>
          {last && (
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400" data-testid="calendar-last-race">
              {t("lastEvent")}: {pick(last.name)} · {last.circuit} · {fmtEventDates(last, lang)}
            </p>
          )}
          {targetEv ? (
            <>
              {seasonRestart && (
                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.25em] text-telemetry" data-testid="calendar-season-restart">
                  {t("seasonRestart")} · {t("seasonLabel")} {champ.next_season.season}
                </p>
              )}
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="calendar-next-race-name">
                {pick(targetEv.name)}
              </h2>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.25em] text-zinc-400" data-testid="calendar-next-race-circuit">
                {targetEv.circuit} · {targetEv.country} · {fmtEventDates(targetEv, lang)}
              </p>
              <div className="mt-6 grid grid-cols-4 max-w-md border border-white/10 divide-x divide-white/10" data-testid="race-countdown">
                {cells.map((c) => (
                  <div key={c.id} className="px-3 py-4 text-center" data-testid={`countdown-${c.id}`}>
                    <span className="block font-mono text-2xl sm:text-3xl font-semibold text-zinc-50 tabular-nums">{c.v}</span>
                    <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.25em] text-red-400">{c.l}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-3 font-display text-3xl font-extrabold uppercase tracking-tight text-zinc-50" data-testid="calendar-season-ended">
              {t("seasonEnded")}
            </p>
          )}
        </Reveal>
        {upcoming.length > 0 && (
          <Reveal delay={0.12}>
            <ol className="divide-y divide-white/5 border-y border-white/10" data-testid="calendar-upcoming-list">
              {upcoming.map((e, i) => (
                <li key={`${e.start}-${i}`} className={`flex items-center justify-between gap-4 px-2 py-3.5 ${i === 0 ? "bg-red-500/5" : ""}`} data-testid={`calendar-event-row-${i}`}>
                  <span className="min-w-0">
                    <span className={`block truncate font-display text-lg font-bold uppercase tracking-tight ${i === 0 ? "text-zinc-50" : "text-zinc-300"}`}>
                      {pick(e.name)}
                    </span>
                    <span className="block font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-400">{e.circuit}</span>
                  </span>
                  <span className="shrink-0 font-mono text-xs uppercase tracking-[0.15em] text-telemetry">{fmtEventDates(e, lang)}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        )}
      </div>
    </section>
  );
}
