import { sport } from "./sport";

const results = Object.values(import.meta.glob("../../content/{sport-results,sport-manual,sport-calendars}/*.json", { eager: true, import: "default" }));

export function eventDetails(year, slug, round) {
  const event = sport.event(year, slug, round);
  if (!event) return null;
  const championship = sport.championship(slug, year);
  const record = results.find(item => item.year === Number(year) && item.slug === slug && (item.sessions || item.results?.length));
  return {
    ...event,
    year: Number(year),
    slug,
    sessions: record?.sessions?.[round] ?? record?.results?.filter(item => item.round === Number(round)).map(item => item.session) ?? [],
    source: championship.source,
    resultsSource: record?.source,
    updated: record?.updated ?? record?.checkedAt ?? championship.checkedAt,
    checkedAt: championship.checkedAt,
    license: record?.license,
    stale: championship.live.stale,
  };
}
