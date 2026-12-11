import { useState } from "react";
import { Flag } from "lucide-react";
import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { Breadcrumb } from "../components/Breadcrumb";
import { Reveal } from "../components/Reveal";
import { SourceLine, UpdatingCard, fmtEventDates } from "../components/ChampionshipPanel";
import { useLanguage } from "../i18n/LanguageContext";
import { sportSections } from "../lib/sport-model.mjs";
import { categoryLabel } from "../config/site";

const SESSION_LABELS = {
  FP1: { it: "Prove Libere 1", en: "Free Practice 1" },
  FP2: { it: "Prove Libere 2", en: "Free Practice 2" },
  FP3: { it: "Prove Libere 3", en: "Free Practice 3" },
  SQ: { it: "Sprint Shootout", en: "Sprint Shootout" },
  SR: { it: "Sprint", en: "Sprint" },
  Q: { it: "Qualifiche", en: "Qualifying" },
  R: { it: "Gara", en: "Race" },
  R1: { it: "Gara 1", en: "Race 1" },
  R2: { it: "Gara 2", en: "Race 2" },
};

function SessionTable({ session, stale, updated, source, testid }) {
  const { t } = useLanguage();
  const hasPoints = session.rows.some((r) => r.points);
  return (
    <div className="border border-white/10 bg-carbon" data-testid={testid}>
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
        <h3 className="font-display text-base font-bold uppercase tracking-tight text-zinc-50">
          {SESSION_LABELS[session.code] ? <SessionName code={session.code} /> : session.code}
        </h3>
        <Flag size={13} className="text-zinc-400" />
      </div>
      <ol>
        {session.rows.map((r) => (
          <li key={r.pos ?? r.name} className="flex items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-5 border-b border-white/5 last:border-0">
            <span className="flex min-w-0 items-center gap-2 sm:gap-3">
              <span className={`w-6 shrink-0 font-display text-base font-extrabold ${r.pos === 1 ? "text-red-400" : "text-zinc-400"}`}>{r.classification || r.pos || "—"}</span>
              <span className="min-w-0">
                <span className="block break-words font-display text-sm font-bold uppercase tracking-tight text-zinc-100">{r.name}</span>
                {r.team && <span className="block break-words font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-400">{r.team}</span>}
              </span>
            </span>
            <span className="flex shrink-0 items-baseline gap-2 sm:gap-4">
              <span className="font-mono text-xs text-zinc-300 tabular-nums">{r.value || "—"}</span>
              {hasPoints && <span className="min-w-5 text-right sm:w-10 font-mono text-xs font-semibold text-telemetry tabular-nums">{r.points ?? ""}</span>}
            </span>
          </li>
        ))}
      </ol>
      <div className="border-t border-white/5 px-5 py-2.5">
        <SourceLine source={source.label} sourceUrl={source.url} updated={updated} stale={stale} testid={`${testid}-source`} />
      </div>
    </div>
  );
}

function SessionName({ code }) {
  const { pick } = useLanguage();
  return <>{pick(SESSION_LABELS[code])}</>;
}

export default function GrandPrixPage({ data }) {
  const { t, pick, lang } = useLanguage();
  const section = sportSections[data.slug];
  const [active, setActive] = useState(data?.sessions.at(-1)?.code ?? null);

  const sessions = data?.sessions || [];
  const activeSession = sessions.find((s) => s.code === active);

  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="gp-page">
      <Seo title={data ? pick(data.name) : "Gran Premio"} description={t("sessionsTitle")} path={data.href} />
      <Masthead activeSection={section} />
      <main id="content" className="px-6 sm:px-10 lg:px-14 py-14 lg:py-20">
        <Reveal>
          <Breadcrumb
            items={[
              { label: t("breadcrumbHome"), to: "/" },
              { label: pick(categoryLabel(section)), to: `/categoria/${section}` },
              { label: pick(data.name) },
            ]}
          />
          {data && (
            <>
              <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-red-400 font-semibold" data-testid="gp-round">
                {t("roundLabel")} {data.round} · {t("seasonLabel")} {data.year} {data.status === "provisional" && `· ${t("provisionalDate")}`} {data.status === "cancelled" && `· ${t("cancelledEvent")}`}
              </p>
              <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="gp-title">
                {pick(data.name)}
              </h1>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400" data-testid="gp-meta">
                {[data.circuit, data.country, fmtEventDates(data, lang)].filter(Boolean).join(" · ")}
              </p>
              {data.note && (
                <p className="mt-4 text-sm text-zinc-300">
                  {pick(data.note)} <a className="underline" href={data.noteSource.url}>{data.noteSource.label}</a>
                </p>
              )}
              <SourceLine source={data.source.label} sourceUrl={data.source.url} updated={data.checkedAt} testid="gp-calendar-source" />
            </>
          )}
        </Reveal>

        <div className="mt-12 max-w-4xl">
          {sessions.length === 0 ? (
            <Reveal delay={0.05}>
              <UpdatingCard label={t("sessionsTitle")} testid="gp-sessions-empty" source={data.source} />
            </Reveal>
          ) : (
            data && (
              <>
                <Reveal delay={0.05}>
                  <div className="flex flex-wrap gap-1.5" data-testid="gp-session-tabs">
                    {sessions.map((s) => (
                      <button
                        key={s.code}
                        type="button"
                        data-testid={`gp-session-tab-${s.code}`}
                        onClick={() => setActive(s.code)}
                        className={`border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.15em] transition-colors duration-300 ${
                          active === s.code ? "border-red-500 bg-red-700 text-white" : "border-white/15 text-zinc-400 hover:text-zinc-100 hover:border-red-500/50"
                        }`}
                      >
                        {SESSION_LABELS[s.code] ? pick(SESSION_LABELS[s.code]) : s.code}
                      </button>
                    ))}
                  </div>
                </Reveal>
                {data.license && <a className="mt-4 inline-block text-xs text-zinc-300 underline" href={data.license}>CC BY-NC-SA 4.0</a>}
                {activeSession && (
                  <Reveal delay={0.1}>
                    <div className="mt-6">
                      <SessionTable session={activeSession} stale={data.stale} updated={data.updated} source={data.resultsSource} testid={`gp-session-table-${activeSession.code}`} />
                    </div>
                  </Reveal>
                )}
              </>
            )
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
