import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trophy, Flag, Medal, Timer } from "lucide-react";
import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { Breadcrumb } from "../components/Breadcrumb";
import { Reveal } from "../components/Reveal";
import { StandingsTable, UpdatingCard, fmtEventDates } from "../components/ChampionshipPanel";
import { useLanguage } from "../i18n/LanguageContext";
import { fetchSeason } from "../lib/api";

function StatCard({ icon: Icon, label, value, sub, testid }) {
  return (
    <div className="border border-white/10 bg-carbon p-5" data-testid={testid}>
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">
        <Icon size={12} className="text-red-500" /> {label}
      </p>
      <p className="mt-3 font-display text-2xl font-extrabold uppercase tracking-tight text-zinc-50">{value}</p>
      {sub && <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-telemetry">{sub}</p>}
    </div>
  );
}

export default function Season2026Page() {
  const { t, pick, lang } = useLanguage();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchSeason(2026).then(setData).catch(() => setError(true));
  }, []);

  const stats = data?.stats;

  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="season-page">
      <Seo title={t("seasonReview")} description={t("seasonReview")} path="/stagione-2026" />
      <Masthead />
      <main className="px-6 sm:px-10 lg:px-14 py-14 lg:py-20">
        <Reveal>
          <Breadcrumb items={[{ label: t("breadcrumbHome"), to: "/" }, { label: "Formula 1", to: "/categoria/f1" }, { label: t("seasonReview") }]} />
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold" data-testid="season-eyebrow">
            Formula 1 · {t("seasonEnded")}
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="season-title">
            {t("seasonReview")}
          </h1>
        </Reveal>

        {error || !data ? (
          <div className="mt-12 max-w-3xl">
            <UpdatingCard label={t("seasonReview")} testid="season-updating" source={{ label: "Jolpica-F1", url: "https://jolpi.ca" }} />
          </div>
        ) : (
          <>
            <Reveal delay={0.05}>
              <div className="mt-12 grid gap-px bg-white/5 sm:grid-cols-2 lg:grid-cols-4" data-testid="season-stats">
                <StatCard icon={Trophy} label={t("championDriver")} value={stats.champion?.name} sub={`${stats.champion?.team} · ${stats.champion?.points} pt`} testid="stat-champion-driver" />
                <StatCard icon={Medal} label={t("championTeam")} value={stats.team_champion?.name} sub={`${stats.team_champion?.points} pt`} testid="stat-champion-team" />
                <StatCard icon={Flag} label={t("racesHeld")} value={stats.races} testid="stat-races" />
                <StatCard icon={Timer} label={t("differentWinners")} value={stats.different_winners} testid="stat-winners" />
              </div>
            </Reveal>

            <div className="mt-14 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
              <Reveal delay={0.08}>
                <div className="border border-white/10 bg-carbon" data-testid="season-winners">
                  <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                    <h2 className="font-display text-lg font-bold uppercase tracking-tight text-zinc-50">{t("winnersEachGp")}</h2>
                    <Flag size={13} className="text-zinc-600" />
                  </div>
                  <ol>
                    {data.rounds.map((r) => (
                      <li key={r.round} className="flex flex-wrap items-baseline gap-x-5 gap-y-1 px-5 py-3 border-b border-white/5 last:border-0" data-testid={`season-winner-row-${r.round}`}>
                        <span className="w-24 shrink-0 font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-500">
                          R{r.round} · {fmtEventDates(r, lang)}
                        </span>
                        <Link to={`/gran-premio/${r.round}`} data-testid={`season-gp-link-${r.round}`} className="min-w-0 font-display text-base font-bold uppercase tracking-tight text-zinc-100 hover:text-red-400 transition-colors">
                          {pick(r.name)}
                          <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-500">{r.circuit}</span>
                        </Link>
                        {r.podium ? (
                          <span className="ml-auto flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-[11px]">
                            <span className="text-zinc-50">
                              <span className="text-red-500 font-semibold">1°</span> {r.podium[0].name}
                              <span className="text-zinc-500"> · {r.podium[0].team}</span>
                            </span>
                            <span className="text-zinc-400"><span className="text-zinc-500">2°</span> {r.podium[1].name}</span>
                            <span className="text-zinc-400"><span className="text-zinc-500">3°</span> {r.podium[2].name}</span>
                            {r.fastest_lap && (
                              <span className="text-telemetry" title={t("flLabel")}>FL {r.fastest_lap.name} {r.fastest_lap.time}</span>
                            )}
                          </span>
                        ) : (
                          <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-600">—</span>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>

              <div className="flex flex-col gap-6">
                <Reveal delay={0.12}>
                  <div className="border border-white/10 bg-carbon" data-testid="season-wins-drivers">
                    <div className="border-b border-white/10 px-5 py-3.5">
                      <h3 className="font-display text-base font-bold uppercase tracking-tight text-zinc-50">{t("winsByDriver")}</h3>
                    </div>
                    <ol>
                      {data.wins_drivers.map((d) => (
                        <li key={d.name} className="flex items-center justify-between gap-3 px-5 py-2.5 border-b border-white/5 last:border-0">
                          <span className="font-display text-sm font-bold uppercase tracking-tight text-zinc-100">{d.name}</span>
                          <span className="font-mono text-xs text-zinc-400 tabular-nums">
                            <span className="text-telemetry font-semibold">{d.wins}</span> {t("winsShort")} · {d.podiums} {t("podiumsShort")}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </Reveal>
                <Reveal delay={0.16}>
                  <div className="border border-white/10 bg-carbon" data-testid="season-wins-teams">
                    <div className="border-b border-white/10 px-5 py-3.5">
                      <h3 className="font-display text-base font-bold uppercase tracking-tight text-zinc-50">{t("winsByTeam")}</h3>
                    </div>
                    <ol>
                      {data.wins_teams.map((tm) => (
                        <li key={tm.name} className="flex items-center justify-between gap-3 px-5 py-2.5 border-b border-white/5 last:border-0">
                          <span className="font-display text-sm font-bold uppercase tracking-tight text-zinc-100">{tm.name}</span>
                          <span className="font-mono text-xs text-zinc-400 tabular-nums">
                            <span className="text-telemetry font-semibold">{tm.wins}</span> {t("winsShort")}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </Reveal>
              </div>
            </div>

            <Reveal delay={0.2}>
              <div className="mt-14 grid gap-5 lg:grid-cols-2" data-testid="season-standings">
                {data.standings.map((table, i) => (
                  <StandingsTable key={i} table={table} stale={data.live?.stale ?? false} testid={`season-standings-${i === 0 ? "drivers" : "constructors"}`} />
                ))}
              </div>
            </Reveal>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
