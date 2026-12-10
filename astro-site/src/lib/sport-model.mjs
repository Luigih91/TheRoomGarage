export const firstYear = 2026;
export const sportSections = {
  f1: "f1", wec: "wec", wrc: "rally", f2: "formule-minori", f3: "formule-minori",
  "formula-regional": "formule-minori", motogp: "motogp", moto2: "motobike",
  moto3: "motobike", worldsbk: "motobike",
};

export function eventPath(year, slug, round) {
  return Number(year) === firstYear && slug === "f1"
    ? `/gran-premio/${round}` : `/evento/${year}/${slug}/${round}`;
}

export function createSnapshotProvider(snapshot) {
  const { directory, years, asOf } = snapshot;
  function championship(slug, year = firstYear) {
    const definition = directory.find(item => item.slug === slug);
    if (!definition) return null;
    const record = years[year]?.[slug] ?? {};
    const events = record.events ?? [];
    const next = Object.entries(years).filter(([candidate]) => Number(candidate) > Number(year))
      .map(([candidate, series]) => ({ season: Number(candidate), ...series[slug] }))
      .find(candidate => candidate.events?.length);
    const nextEvent = next?.events.find(event => event.end >= asOf && event.status === "published");
    const concluded = !!events.length && events.every(event => event.end < asOf);
    const stale = record.updated && !concluded && Date.parse(asOf) - Date.parse(record.updated) > 7 * 86400000;
    return {
      ...definition, ...record, season: Number(year), events,
      updated: record.updated ?? record.checkedAt,
      source: record.source ?? (Number(year) === firstYear ? definition.source : null),
      standings_url: Number(year) === firstYear ? definition.standings_url : null,
      standings: record.standings ?? [],
      events_count: events.length,
      last_event: events.filter(event => event.end < asOf && event.status !== "cancelled").at(-1),
      next_event: events.find(event => event.end >= asOf && event.status !== "cancelled"),
      next_season: nextEvent ? { season: next.season, event: nextEvent, source: next.source, checkedAt: next.checkedAt } : null,
      season_concluded: concluded,
      live: { stale: Boolean(stale) },
    };
  }
  return {
    updated: asOf,
    years: Object.keys(years).map(Number).sort((a, b) => a - b),
    championships: directory.map(item => championship(item.slug)),
    championship,
    event(year, slug, round) {
      return championship(slug, year)?.events.find(event => event.round === Number(round));
    },
  };
}
