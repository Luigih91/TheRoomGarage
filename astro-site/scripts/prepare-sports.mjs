import { readdir, readFile, writeFile } from "node:fs/promises";
import { eventPath } from "../src/lib/sport-model.mjs";

const root = new URL("../content/", import.meta.url);
const read = async path => JSON.parse(await readFile(new URL(path, root), "utf8"));
const date = value => /^20\d{2}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value))
  && new Date(value).toISOString().slice(0, 10) === value;
const label = value => !!value?.it?.trim() && !!value?.en?.trim();
const source = value => {
  const url = new URL(value.url);
  return value.label?.trim() && url.protocol === "https:" && !url.username && !url.password;
};

export async function prepareSports() {
  const directory = await read("sport-directory.json");
  const years = { 2026: {}, 2027: {} };
  const declared = new Set(directory.map(series => series.slug));
  const targets = ["sport-calendars", "sport-results", "sport-manual"];
  const asOf = new Date().toISOString().slice(0, 10);
  for (const folder of targets) {
    for (const file of (await readdir(new URL(`${folder}/`, root))).filter(file => file.endsWith(".json"))) {
      const row = await read(`${folder}/${file}`);
      if (!Number.isInteger(row.year) || row.year < 2026 || !declared.has(row.slug) ||
          !date(row.checkedAt ?? row.updated) || !source(row.source) || (row.standingsSource && !source(row.standingsSource)) || file !== `${row.year}-${row.slug}.json`) {
        throw Error(`Fonte o identificativo sportivo non valido: ${file}`);
      }
      const series = ((years[row.year] ??= {})[row.slug] ??= {});
      if (row.events) {
        if (series.events) throw Error(`Calendario duplicato: ${file}`);
        const rounds = new Set();
        for (const event of row.events) {
          if (!Number.isInteger(event.round) || event.round < 1 || rounds.has(event.round) || !label(event.name) ||
              !date(event.start) || !date(event.end) || event.start > event.end || !event.start.startsWith(`${row.year}-`)
              || !["published", "provisional", "cancelled"].includes(event.status)
              || (event.note && (!label(event.note) || !source(event.noteSource)))) throw Error(`Evento sportivo non valido: ${file}`);
          rounds.add(event.round);
        }
        Object.assign(series, {
          source: row.source, scope: row.scope, checkedAt: row.checkedAt ?? row.updated,
          events: row.events.map(event => ({ ...event, href: eventPath(row.year, row.slug, event.round) }))
            .sort((a, b) => a.start.localeCompare(b.start)),
        });
      }
      if (row.standings || row.sessions || row.results?.length) {
        if (series.standings) throw Error(`Risultati duplicati: ${file}`);
        const fetched = row.updated ?? row.checkedAt;
        const tables = row.standings ?? [];
        for (const table of tables) {
          if (!label(table.title) || (table.officialSource && !source(table.officialSource)) || !table.rows?.length || table.rows.some(entry =>
            !Number.isInteger(entry.pos) || entry.pos < 1 || !entry.name?.trim() ||
            typeof entry.points !== "number" || !Number.isFinite(entry.points))) throw Error(`Classifica non valida: ${file}`);
        }
        const rounds = Object.entries(row.sessions ?? {}).map(([round, sessions]) => [Number(round), sessions]);
        for (const record of row.results ?? []) {
          const index = rounds.findIndex(([round]) => round === record.round);
          if (index >= 0) rounds[index][1].push(record.session);
          else rounds.push([record.round, [record.session]]);
        }
        for (const [round, sessions] of rounds) {
          const event = series.events?.find(item => item.round === round);
          if (!event || !Number.isInteger(round) || new Set(sessions.map(session => session.code)).size !== sessions.length ||
              sessions.some(session => !session.code?.trim() || !session.rows?.length ||
              session.rows.some(entry => !Number.isInteger(entry.pos) || entry.pos < 1 || !entry.name?.trim()))) {
            if (event && sessions.length === 0) continue;
            throw Error(`Sessione senza calendario o non valida: ${file}`);
          }
          const result = sessions.find(session => session.code === "R");
          if (result) {
            event.podium = result.rows.filter(item => item.pos <= 3).map(({ pos, name, team }) => ({ pos, name, team }));
            event.result = { winner: event.podium[0]?.name, team: event.podium[0]?.team };
          }
        }
        Object.assign(series, {
          updated: fetched,
          resultsSource: row.source,
          license: row.license,
          standings: tables.map(table => ({
            ...table, source: (table.officialSource ?? row.standingsSource ?? row.source).label,
            source_url: (table.officialSource ?? row.standingsSource ?? row.source).url, updated: fetched,
          })),
        });
        if (row.slug === "f1") {
          const last = series.events.filter(event => event.podium?.length).at(-1);
          if (last) series.last_result = {
            podium: last.podium.map(entry => ({ ...entry, detail: entry.team })),
            source: row.source.label, source_url: row.source.url, updated: fetched,
          };
        }
      }
    }
  }
  await writeFile(new URL("../src/lib/sport-summary.generated.json", import.meta.url),
    JSON.stringify({ directory, years, asOf }) + "\n");
}
