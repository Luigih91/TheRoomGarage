import { useState } from "react";
import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { Breadcrumb } from "../components/Breadcrumb";
import { ChampionshipPanel } from "../components/ChampionshipPanel";
import { SeasonSelect } from "../components/SeasonSelect";
import { useLanguage } from "../i18n/LanguageContext";
import { sport } from "../lib/sport";

function SeasonStats({ championship }) {
  const { t } = useLanguage();
  if (!championship.season_concluded || championship.standings.length < 2) return null;
  const [drivers, teams] = championship.standings;
  const races = championship.events.filter(event => event.podium?.length);
  const stats = [
    [t("championDriver"), drivers.rows[0].name, drivers.rows[0].points],
    [t("championTeam"), teams.rows[0].name, teams.rows[0].points],
    [t("racesHeld"), races.length],
    [t("differentWinners"), new Set(races.map(event => event.podium[0].name)).size],
  ];
  return (
    <dl className="mt-8 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4" data-testid="season-stats">
      {stats.map(([label, value, points]) => (
        <div key={label} className="bg-carbon p-5">
          <dt className="font-mono text-xs uppercase text-zinc-400">{label}</dt>
          <dd className="mt-3 font-display text-2xl font-bold text-zinc-50">{value}</dd>
          {points !== undefined && <dd className="mt-1 font-mono text-xs text-telemetry">{points} pt</dd>}
        </div>
      ))}
    </dl>
  );
}

export default function SeasonPage({ year: initialYear }) {
  const { t } = useLanguage();
  const [year, setYear] = useState(initialYear);
  const title = `${t("seasonSummary")} ${year}`;
  function selectYear(value) {
    setYear(value);
    window.location.assign(`/stagione-${value}`);
  }
  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="season-page">
      <Seo title={title} path={`/stagione-${year}`} />
      <Masthead activeSection="f1" />
      <main id="content" className="px-6 sm:px-10 lg:px-14 py-14 lg:py-20">
        <Breadcrumb items={[{ label: t("breadcrumbHome"), to: "/" }, { label: title }]} />
        <h1 className="mt-8 font-display text-4xl font-extrabold uppercase text-zinc-50" data-testid="season-title">{title}</h1>
        <div className="mt-8"><SeasonSelect year={year} onChange={selectYear} /></div>
        <SeasonStats championship={sport.championship("f1", year)} />
        <div className="mt-8 space-y-8">
          {sport.championships.map(({ slug }) => <ChampionshipPanel key={`${year}-${slug}`} champ={sport.championship(slug, year)} />)}
        </div>
      </main>
      <Footer />
    </div>
  );
}
