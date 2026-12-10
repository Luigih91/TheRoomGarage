import { Link } from "../lib/navigation";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { Reveal } from "./Reveal";
import { useLanguage } from "../i18n/LanguageContext";
import { SERIES_TEASERS, categoryLabel } from "../config/site";
import { fmtEventDates } from "./ChampionshipPanel";

export function MotorsportSection({ championships }) {
  const { t, pick, lang } = useLanguage();
  const bySlug = Object.fromEntries((championships || []).map((c) => [c.slug, c]));

  return (
    <section id="motorsport" data-testid="series-section" className="px-6 sm:px-10 lg:px-14 py-16 lg:py-24 border-b border-white/10">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-red-400 font-semibold">{t("seriesEyebrow")}</p>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-tight text-zinc-50">{t("seriesTitle")}</h2>
      </Reveal>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5" data-testid="series-teasers">
        {SERIES_TEASERS.map(({ section, champ: champSlug }, i) => {
          const champ = bySlug[champSlug];
          const label = pick(categoryLabel(section));
          return (
            <Reveal key={section} delay={i * 0.07}>
              <Link
                to={`/categoria/${section}`}
                data-testid={`series-card-${section}`}
                className="group flex h-full flex-col border border-white/10 bg-surface p-6 hover:border-red-500/40 transition-colors duration-300"
              >
                <div className="flex items-start justify-between">
                  <h3 className="font-display text-2xl font-extrabold uppercase tracking-tight text-zinc-50 group-hover:text-red-400 transition-colors duration-300">{label}</h3>
                  <ArrowUpRight size={16} className="text-zinc-400 transition-all duration-300 group-hover:text-red-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <div className="mt-auto pt-8">
                  {champ?.next_event ? (
                    <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-400" data-testid={`series-next-${section}`}>
                      <CalendarDays size={11} className="mr-1.5 inline text-red-400" />
                      {pick(champ.next_event.name)} · {fmtEventDates(champ.next_event, lang)}
                    </p>
                  ) : champ ? (
                    <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-telemetry" data-testid={`series-next-${section}`}>
                      {champ.season_concluded ? t("seasonEnded") : t("updating")}
                    </p>
                  ) : (
                    <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-400">{t("updating")}</p>
                  )}
                  <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-400">{t("viewSection")} →</p>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
