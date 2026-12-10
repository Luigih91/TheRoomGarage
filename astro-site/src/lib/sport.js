import snapshot from "../../content/sport-snapshot.json";

export function createSnapshotProvider(snapshot) {
  const mockSource = { label: "Fixture DEMO · The Room Garage" };
  const drivers = [
    { pos: 1, name: "Demo A", team: "Demo 01", points: 25 },
    { pos: 2, name: "Demo B", team: "Demo 02", points: 18 },
    { pos: 3, name: "Demo C", team: "Demo 02", points: 15 },
  ];
  const teams = [
    { pos: 1, name: "Demo 02", points: 33 },
    { pos: 2, name: "Demo 01", points: 25 },
  ];
  const standings = [
    { title: { it: "Classifica piloti · DEMO", en: "Driver standings · DEMO" }, rows: drivers },
    { title: { it: "Classifica squadre · DEMO", en: "Team standings · DEMO" }, rows: teams },
  ].map(table => ({ ...table, source: mockSource.label, updated: snapshot.updated }));
  const championships = snapshot.championships.map(championship => {
    const past = championship.events.filter(event => event.end < snapshot.updated);
    const future = championship.events.filter(event => event.end >= snapshot.updated);
    return {
      ...championship,
      standings: championship.slug === "f1" ? standings : null,
      last_result: null,
      next_season: null,
      status: snapshot.status,
      updated: snapshot.updated,
      events_count: championship.events.length,
      last_event: past.at(-1),
      next_event: future[0],
      season_concluded: past.length > 0 && future.length === 0,
    };
  });

  function championship(slug) {
    return championships.find(item => item.slug === slug);
  }

  return {
    updated: snapshot.updated,
    championships,
    championship,
    race(round) {
      const f1 = championship("f1");
      const event = f1.events[Number(round) - 1];
      if (!event) return null;
      const sessions = Number(round) === 1 ? [
        { code: "Q", rows: drivers.map(({ points, ...driver }) => driver) },
        { code: "R", rows: drivers },
      ] : [];
      return { ...event, round: Number(round), sessions, source: sessions.length ? mockSource : f1.source,
        updated: snapshot.updated, status: snapshot.status };
    },
    season() {
      return {
        stats: { champion: drivers[0], team_champion: teams[0], races: 1, different_winners: 1 },
        rounds: championship("f1").events.map((event, index) => ({
          ...event, round: index + 1, podium: index === 0 ? drivers : null,
        })),
        wins_drivers: [{ ...drivers[0], wins: 1, podiums: 1 }],
        wins_teams: [{ name: drivers[0].team, wins: 1 }],
        standings,
      };
    },
  };
}

export const sport = createSnapshotProvider(snapshot);
