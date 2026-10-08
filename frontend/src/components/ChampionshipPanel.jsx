import { RefreshCw, Trophy, CalendarDays, Flag } from "lucide-react";
import { Reveal } from "./Reveal";
import { useLanguage } from "../i18n/LanguageContext";

export function fmtEventDates(ev, lang) {
  if (!ev) return "—";
  const locale = lang === "it" ? "it-IT" : "en-GB";
  const s = new Date(`${ev.start}T12:00:00`);
  const e = new Date(`${ev.end}T12:00:00`);
  const day = (d) => new Intl.DateTimeFormat(locale, { day: "numeric" }).format(d);
  const month = (d) => new Intl.DateTimeFormat(locale, { month: "short" }).format(d);
  if (ev.start === ev.end) return `${day(s)} ${month(s)}`;
  if (s.getMonth() === e.getMonth()) return `${day(s)}–${day(e)} ${month(s)}`;
  return `${day(s)} ${month(s)} – ${day(e)} ${month(e)}`;
}

function InfoCard({ icon: Icon, label, children, testid }) {
  return (
    <div className="border border-white/10 bg-carbon p-5" data-testid={testid}>
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">
        <Icon size={12} className="text-red-500" /> {label}
      </p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function ChampionshipPanel({ champ }) {
  const { t, pick, lang } = useLanguage();
  const today = new Date().toISOString().slice(0, 10);
  const hasEvents = champ.events && champ.events.length > 0;

  return (
    <Reveal>
      <div className="border border-white/10 bg-surface" data-testid={`championship-panel-${champ.slug}`}>
        <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-5 lg:px-7 py-5">
          <h2 className="font-display text-2xl lg:text-3xl font-extrabold uppercase tracking-tight text-zinc-50">{champ.name}</h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">{pick(champ.full_name)}</span>
          <span className="ml-auto flex flex-wrap items-center gap-2">
            <span className="border border-red-500/50 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-red-400">
              {t("seasonLabel")} {champ.season}
            </span>
            {champ.classes.map((c) => (
              <span key={c} className="border border-white/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-400">
                {c}
              </span>
            ))}
          </span>
        </div>

        <div className="grid gap-px bg-white/5 sm:grid-cols-3">
          <InfoCard icon={Flag} label={t("lastEvent")} testid={`champ-last-${champ.slug}`}>
            {champ.last_event ? (
              <>
                <p className="font-display text-lg font-bold uppercase tracking-tight text-zinc-200">{pick(champ.last_event.name)}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-500">
                  {champ.last_event.circuit} · {fmtEventDates(champ.last_event, lang)}
                </p>
              </>
            ) : (
              <p className="font-mono text-xs text-zinc-500">—</p>
            )}
          </InfoCard>
          <InfoCard icon={CalendarDays} label={t("nextEvent")} testid={`champ-next-${champ.slug}`}>
            {champ.next_event ? (
              <>
                <p className="font-display text-lg font-bold uppercase tracking-tight text-red-400">{pick(champ.next_event.name)}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-500">
                  {champ.next_event.circuit} · {fmtEventDates(champ.next_event, lang)}
                </p>
              </>
            ) : (
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-telemetry">
                {hasEvents ? t("seasonEnded") : t("calendarUpdating")}
              </p>
            )}
          </InfoCard>
          <InfoCard icon={Trophy} label={t("driversStandings")} testid={`champ-standings-${champ.slug}`}>
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-telemetry">
              <RefreshCw size={11} /> {t("updating")}
            </p>
            <p className="mt-2 font-mono text-[10px] leading-relaxed text-zinc-600">{t("updatingNote")}</p>
          </InfoCard>
        </div>

        {hasEvents && (
          <div className="border-t border-white/10" data-testid={`champ-calendar-${champ.slug}`}>
            <p className="px-5 lg:px-7 pt-4 pb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">
              {t("calendarLabel")} {champ.season} · {t("officialDates")}
            </p>
            <ol className="max-h-72 overflow-y-auto">
              {champ.events.map((e, i) => {
                const isPast = e.end < today;
                const isNext = champ.next_event && e.start === champ.next_event.start && e.circuit === champ.next_event.circuit;
                return (
                  <li
                    key={`${e.start}-${i}`}
                    className={`flex items-center justify-between gap-4 px-5 lg:px-7 py-2.5 border-t border-white/5 ${isPast ? "opacity-40" : ""} ${isNext ? "bg-red-500/5" : ""}`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${isNext ? "bg-red-500" : isPast ? "bg-zinc-700" : "bg-zinc-500"}`} />
                      <span className="truncate font-display text-base font-bold uppercase tracking-tight text-zinc-200">{pick(e.name)}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-500">
                      {e.circuit} · {fmtEventDates(e, lang)}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
        {!hasEvents && (
          <div className="border-t border-white/10 px-5 lg:px-7 py-6" data-testid={`champ-calendar-empty-${champ.slug}`}>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-telemetry">{t("calendarUpdating")}</p>
          </div>
        )}
        {champ.note && (
          <p className="border-t border-white/5 px-5 lg:px-7 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-600">{pick(champ.note)}</p>
        )}
      </div>
    </Reveal>
  );
}
