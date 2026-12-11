import { useState } from "react";
import { Link } from "../lib/navigation";
import { RefreshCw, Trophy, CalendarDays, Flag, Medal } from "lucide-react";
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

function fmtUpdated(iso, lang) {
  const locale = lang === "it" ? "it-IT" : "en-GB";
  if (iso.includes("T")) {
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  }
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${iso}T12:00:00`));
}

export function SourceLink({ source, testid }) {
  const { t } = useLanguage();
  if (!source?.url) return null;
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      data-testid={testid}
      className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-400 underline decoration-white/20 underline-offset-4 hover:text-red-400 transition-colors"
    >
      {t("officialSource")}: {source.label}
    </a>
  );
}

export function SourceLine({ source, updated, testid, sourceUrl, stale }) {
  const { t, lang } = useLanguage();
  return (
    <p className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-[9px] uppercase tracking-[0.15em] text-zinc-400" data-testid={testid}>
      <span>{t("sourceLabel")}:</span>
      {sourceUrl ? (
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer" data-testid={`${testid}-link`} className="underline decoration-white/20 underline-offset-4 hover:text-red-400 transition-colors">{source}</a>
      ) : (
        <span>{source}</span>
      )}
      <span>· {t("updatedPrefix")} {fmtUpdated(updated, lang)}</span>
      {stale && (
        <span className="border border-amber-500/40 px-1.5 py-0.5 text-amber-400" data-testid={`${testid}-stale`}>{t("staleData")}</span>
      )}
    </p>
  );
}

export function StandingsTable({ table, compact = false, testid, stale = false }) {
  const { pick } = useLanguage();
  const rows = compact ? table.rows.slice(0, 5) : table.rows;
  return (
    <div className="min-w-0 border border-white/10 bg-carbon" data-testid={testid}>
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
        <h3 className="font-display text-base font-bold uppercase tracking-tight text-zinc-50">{pick(table.title)}</h3>
        <Trophy size={13} className="text-zinc-400" />
      </div>
      <ol>
        {rows.map((r) => (
          <li key={r.pos} className="flex items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-5 border-b border-white/5 last:border-0">
            <span className="flex min-w-0 items-center gap-2 sm:gap-3">
              <span className={`w-5 shrink-0 font-display text-base font-extrabold ${r.pos === 1 ? "text-red-400" : "text-zinc-400"}`}>{r.pos}</span>
              <span className="min-w-0">
                <span className="block break-words font-display text-sm font-bold uppercase tracking-tight text-zinc-100">{r.name}</span>
                {r.detail && <span className="block break-words font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-400">{r.detail}</span>}
              </span>
            </span>
            <span className="shrink-0 font-mono text-xs font-semibold text-telemetry tabular-nums">{r.points}</span>
          </li>
        ))}
      </ol>
      <div className="border-t border-white/5 px-5 py-2.5">
        <SourceLine source={table.source} sourceUrl={table.source_url} updated={table.updated} stale={stale} testid={`${testid}-source`} />
      </div>
    </div>
  );
}

export function UpdatingCard({ label, testid, source, standingsUrl }) {
  const { t } = useLanguage();
  return (
    <div className="border border-dashed border-white/15 bg-carbon p-5" data-testid={testid}>
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-400">
        <Trophy size={12} className="text-red-400" /> {label}
      </p>
      <p className="mt-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-telemetry">
        <RefreshCw size={11} /> {t("sportsUnavailable")}
      </p>
      <p className="mt-2 font-mono text-[10px] leading-relaxed text-zinc-400">{t("sportsUnavailableDetails")}</p>
      <div className="mt-3 flex flex-col items-start gap-1.5">
        <SourceLink source={source} testid={`${testid}-source-link`} />
        {standingsUrl && (
          <a href={standingsUrl} target="_blank" rel="noopener noreferrer" data-testid={`${testid}-standings-link`} className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-400 underline decoration-white/20 underline-offset-4 hover:text-red-400 transition-colors">
            {t("officialStandings")}
          </a>
        )}
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, label, children, testid }) {
  return (
    <div className="border border-white/10 bg-carbon p-5" data-testid={testid}>
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-400">
        <Icon size={12} className="text-red-400" /> {label}
      </p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function LastResult({ result, testid, source, stale = false }) {
  const { t, pick } = useLanguage();
  if (!result) return <UpdatingCard label={t("lastResultLabel")} testid={testid} source={source} />;
  return (
    <div className="border border-white/10 bg-carbon p-5" data-testid={testid}>
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-400">
        <Medal size={12} className="text-red-400" /> {t("lastResultLabel")}
      </p>
      <ol className="mt-3 space-y-1.5">
        {result.podium.map((r) => (
          <li key={r.pos} className="flex items-baseline gap-3">
            <span className={`w-4 font-display text-sm font-extrabold ${r.pos === 1 ? "text-red-400" : "text-zinc-400"}`}>{r.pos}</span>
            <span className="font-display text-sm font-bold uppercase tracking-tight text-zinc-100">{r.name}</span>
            {r.detail && <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-400">{r.detail}</span>}
          </li>
        ))}
      </ol>
      {result.note && <p className="mt-3 font-mono text-[10px] leading-relaxed text-zinc-400">{pick(result.note)}</p>}
      <SourceLine source={result.source} sourceUrl={result.source_url} updated={result.updated} stale={stale} testid={`${testid}-source`} />
    </div>
  );
}

export function ChampionshipPanel({ champ }) {
  const { t, pick, lang } = useLanguage();
  const [activeClass, setActiveClass] = useState(champ.classes[0] ?? null);
  const today = new Date().toISOString().slice(0, 10);
  const hasEvents = champ.events && champ.events.length > 0;
  const stale = champ.live?.stale ?? false;

  const classData = activeClass ? champ.class_data?.[activeClass] : null;
  const tables = classData ? classData.standings : champ.standings;
  const lastResult = classData ? classData.last_result : champ.last_result;

  return (
    <Reveal>
      <div className="border border-white/10 bg-surface" data-testid={`championship-panel-${champ.slug}`}>
        <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-5 lg:px-7 py-5">
          <h2 className="font-display text-2xl lg:text-3xl font-extrabold uppercase tracking-tight text-zinc-50">{champ.name}</h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">{pick(champ.full_name)}</span>
          <span className="ml-auto flex flex-wrap items-center gap-2">
            {champ.classes.length > 0 && champ.class_data ? (
              <div className="flex gap-1.5" data-testid={`class-tabs-${champ.slug}`}>
                {champ.classes.map((c) => (
                  <button
                    key={c}
                    type="button"
                    data-testid={`class-tab-${champ.slug}-${c}`}
                    onClick={() => setActiveClass(c)}
                    className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] transition-colors duration-300 ${
                      activeClass === c ? "border-red-500 bg-red-700 text-white" : "border-white/15 text-zinc-400 hover:text-zinc-100 hover:border-red-500/50"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            ) : (
              champ.classes.map((c) => (
                <span key={c} className="border border-white/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-400">{c}</span>
              ))
            )}
            <span className="border border-red-500/50 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-red-400">
              {t("seasonLabel")} {champ.season}
            </span>
          </span>
        </div>

        {champ.slug === "f1" && champ.season_concluded && (
          <div className="border-b border-white/10 px-5 lg:px-7 py-4">
            <Link to={`/stagione-${champ.season}`} data-testid="champ-season-review-f1" className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-telemetry hover:text-red-400 transition-colors">
              <Trophy size={12} className="text-red-400" /> {t("seasonReview")} →
            </Link>
          </div>
        )}
        <div className="grid gap-px bg-white/5 sm:grid-cols-3">
          <InfoCard icon={Flag} label={t("lastEvent")} testid={`champ-last-${champ.slug}`}>
            {champ.last_event ? (
              <>
                <p className="font-display text-lg font-bold uppercase tracking-tight text-zinc-200">{pick(champ.last_event.name)}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-400">
                  {champ.last_event.circuit} · {fmtEventDates(champ.last_event, lang)}
                </p>
              </>
            ) : (
              <p className="font-mono text-xs text-zinc-400">—</p>
            )}
          </InfoCard>
          <InfoCard icon={CalendarDays} label={t("nextEvent")} testid={`champ-next-${champ.slug}`}>
            {champ.next_event ? (
              <>
                <p className="font-display text-lg font-bold uppercase tracking-tight text-red-400">{pick(champ.next_event.name)}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-400">
                  {champ.next_event.circuit} · {fmtEventDates(champ.next_event, lang)}
                </p>
              </>
            ) : champ.next_season ? (
              <>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-telemetry">{t("seasonRestart")} · {t("seasonLabel")} {champ.next_season.season}</p>
                <p className="mt-1 font-display text-lg font-bold uppercase tracking-tight text-red-400">{pick(champ.next_season.event.name)}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-400">
                  {champ.next_season.event.circuit} · {fmtEventDates(champ.next_season.event, lang)}
                </p>
              </>
            ) : (
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-telemetry">
                {hasEvents ? t("seasonEnded") : t("calendarUpdating")}
              </p>
            )}
          </InfoCard>
          <LastResult result={lastResult} testid={`champ-result-${champ.slug}`} source={champ.source} stale={stale} />
        </div>

        {champ.next_event?.grid && (
          <div className="border-t border-white/10 p-5 lg:p-7" data-testid={`champ-grid-${champ.slug}`}>
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-400">
              <Flag size={12} className="text-red-400" /> {t("gridLabel")} — {pick(champ.next_event.name)}
            </p>
            <ol className="mt-4 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {champ.next_event.grid.rows.map((r) => (
                <li key={r.pos} className="flex items-baseline gap-3 border-b border-white/5 py-1.5">
                  <span className={`w-5 shrink-0 font-display text-sm font-extrabold ${r.pos === 1 ? "text-red-400" : "text-zinc-400"}`}>{r.pos}</span>
                  <span className="min-w-0 truncate font-display text-sm font-bold uppercase tracking-tight text-zinc-100">{r.name}</span>
                  <span className="ml-auto shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-400">{r.team}</span>
                </li>
              ))}
            </ol>
            <SourceLine source={champ.next_event.grid.source} sourceUrl={champ.next_event.grid.source_url} updated={champ.next_event.grid.updated} stale={stale} testid={`champ-grid-${champ.slug}-source`} />
          </div>
        )}

        <div className="border-t border-white/10 p-5 lg:p-7">
          {tables && tables.length > 0 ? (
            <div className="grid gap-5 lg:grid-cols-2" data-testid={`champ-standings-${champ.slug}`}>
              {tables.map((table, i) => (
                <StandingsTable key={i} table={table} stale={stale} testid={`standings-table-${champ.slug}-${i}`} />
              ))}
            </div>
          ) : (
            <UpdatingCard label={t("driversStandings")} testid={`champ-standings-empty-${champ.slug}`} source={champ.source} standingsUrl={champ.standings_url} />
          )}
        </div>

        {hasEvents && (
          <div className="border-t border-white/10" data-testid={`champ-calendar-${champ.slug}`}>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 lg:px-7 pt-4 pb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-400">
              {t("calendarLabel")} {champ.season} · {t(champ.scope === "dates-only" ? "datesOnly" : "officialDates")} · {champ.checkedAt}
              <SourceLink source={champ.source} testid={`champ-calendar-source-${champ.slug}`} />
            </p>
            <ol className="max-h-72 overflow-y-auto">
              {champ.events.map((e, i) => {
                const isPast = e.end < today;
                const isNext = champ.next_event && e.start === champ.next_event.start && e.circuit === champ.next_event.circuit;
                return (
                  <li
                    key={`${e.start}-${i}`}
                    className={`flex flex-wrap items-center justify-between gap-2 px-5 lg:px-7 py-2.5 border-t border-white/5 ${isNext ? "bg-red-500/5" : ""}`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${isNext ? "bg-red-500" : isPast ? "bg-zinc-700" : "bg-zinc-500"}`} />
                      <span className="min-w-0">
                        {e.href ? (
                          <Link to={e.href} data-testid={`champ-event-link-f1-${i}`} className="block truncate font-display text-base font-bold uppercase tracking-tight text-zinc-200 hover:text-red-400 transition-colors">
                            {pick(e.name)}
                          </Link>
                        ) : (
                          <span className="block truncate font-display text-base font-bold uppercase tracking-tight text-zinc-200">{pick(e.name)}</span>
                        )}
                        {e.note && <span className="block text-xs text-zinc-300">{pick(e.note)}</span>}
                        {e.result && (
                          <span className="block truncate font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-400" data-testid={`champ-event-winner-${champ.slug}-${i}`}>
                            {t("winnerLabel")}: {e.result.winner} · {e.result.team}
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="min-w-0 max-w-full break-words font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-400">
                      {[e.circuit, fmtEventDates(e, lang), e.status === "provisional" ? t("provisionalDate") : e.status === "cancelled" ? t("cancelledEvent") : ""].filter(Boolean).join(" · ")}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
        {!hasEvents && (
          <div className="border-t border-white/10 px-5 lg:px-7 py-6" data-testid={`champ-calendar-empty-${champ.slug}`}>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-telemetry">{t("calendarUnavailable")}</p>
          </div>
        )}
        {champ.note && (
          <p className="border-t border-white/5 px-5 lg:px-7 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">{pick(champ.note)}</p>
        )}
      </div>
    </Reveal>
  );
}
