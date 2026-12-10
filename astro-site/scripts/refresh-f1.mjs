import { execFile } from "node:child_process";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { setTimeout as delay } from "node:timers/promises";

const exec = promisify(execFile);
const api = "https://api.jolpi.ca/ergast/f1";
const source = { label: "Jolpica-F1 · CC BY-NC-SA 4.0", url: "https://jolpi.ca" };
const license = "https://creativecommons.org/licenses/by-nc-sa/4.0/";

async function fetchPage(url) {
  // curl uses the operating system proxy configuration, including on Windows.
  const { stdout } = await exec(process.platform === "win32" ? "curl.exe" : "curl", [
    "--fail", "--silent", "--show-error", "--max-time", "25", "--user-agent",
    "TheRoomGarage/1.0 (non-commercial editorial snapshot; theroomgarage.it)", url,
  ], { maxBuffer: 2 * 1024 * 1024 });
  return JSON.parse(stdout).MRData;
}

function position(value) {
  if (!/^\d+$/.test(value) || Number(value) < 1) throw Error("Posizione non valida");
  return Number(value);
}

function points(value) {
  const result = Number(value);
  if (value === undefined || value === "" || !Number.isFinite(result) || result < 0) throw Error("Punteggio non valido");
  return result;
}

function driverName(driver) {
  if (!driver?.givenName || !driver?.familyName) throw Error("Pilota non identificato");
  return `${driver.givenName} ${driver.familyName}`;
}

export async function collectF1(calendar, request = fetchPage, pause = delay) {
  const { year, events } = calendar;
  if (!events.length) throw Error("Il refresh richiede un calendario verificato");
  async function get(endpoint, offset = 0) {
    await pause(350);
    const data = await request(`${api}/${year}/${endpoint}/?limit=100&offset=${offset}`);
    if (!data || !/^\d+$/.test(data.total) || Number(data.offset) !== offset) throw Error("Risposta Jolpica incompleta");
    return data;
  }
  async function standings(endpoint, field, map) {
    const list = (await get(endpoint)).StandingsTable?.StandingsLists?.[0];
    if (Number(list?.season) !== year || !Array.isArray(list?.[field]) || !list[field].length) {
      throw Error("Classifica non disponibile");
    }
    return { round: position(list.round), rows: list[field].map(map) };
  }
  const drivers = await standings("driverstandings", "DriverStandings", row => ({
    pos: position(row.position), name: driverName(row.Driver),
    detail: row.Constructors.map(team => team.name).join(" / "), points: points(row.points),
  }));
  const teams = await standings("constructorstandings", "ConstructorStandings", row => ({
    pos: position(row.position), name: row.Constructor.name, points: points(row.points),
  }));
  if (drivers.round !== teams.round || !events.some(event => event.round === drivers.round)) {
    throw Error("Le classifiche non sono allineate al calendario verificato");
  }
  const sessions = Object.fromEntries(events.map(event => [event.round, []]));
  for (const [endpoint, key, code] of [
    ["qualifying", "QualifyingResults", "Q"], ["sprint", "SprintResults", "SR"], ["results", "Results", "R"],
  ]) {
    const byRound = new Map();
    let offset = 0;
    let total;
    do {
      const data = await get(endpoint, offset);
      const races = data.RaceTable?.Races;
      total ??= Number(data.total);
      if (Number(data.total) !== total || !Array.isArray(races)) throw Error("Paginazione instabile");
      let count = 0;
      for (const race of races) {
        const round = position(race.round);
        const event = events.find(item => item.round === round);
        if (!event || Number(race.season) !== year || race.date !== (event.providerDate || event.end)) {
          throw Error(`Round ${round} da confrontare con il calendario ufficiale`);
        }
        const rows = byRound.get(round) ?? [];
        for (const row of race[key]) {
          const team = row.Constructor?.name;
          if (!team) throw Error("Costruttore non indicato");
          rows.push({
            pos: position(row.position), name: driverName(row.Driver), team,
            ...(code === "Q"
              ? { value: row.Q3 || row.Q2 || row.Q1 || "" }
              : { value: row.Time?.time ?? "", points: points(row.points),
                  ...(row.positionText && row.positionText !== row.position ? { classification: row.positionText } : {}) }),
          });
          count++;
        }
        byRound.set(round, rows);
      }
      if (!count && offset < total) throw Error("Pagina risultati vuota");
      offset += count;
    } while (offset < total);
    if (offset !== total) throw Error("Conteggio risultati incoerente");
    for (const [round, rows] of byRound) {
      if (new Set(rows.map(row => row.pos)).size !== rows.length || rows[0]?.pos !== 1) {
        throw Error(`Risultati incompleti per ${code}, round ${round}`);
      }
      sessions[round].push({ code, rows });
    }
  }
  if (events.some(event => event.round <= drivers.round && !sessions[event.round].some(session => session.code === "R"))) {
    throw Error("Mancano gare precedenti al round delle classifiche");
  }
  return {
    slug: "f1", year, updated: new Date().toISOString().slice(0, 10), source, license,
    throughRound: drivers.round,
    standings: [
      { title: { it: "Classifica piloti", en: "Driver standings" }, rows: drivers.rows },
      { title: { it: "Classifica costruttori", en: "Constructor standings" }, rows: teams.rows },
    ],
    sessions,
  };
}

async function main() {
  const year = process.argv[2] ?? "2026";
  if (!/^20\d{2}$/.test(year)) throw Error("Indicare l’anno, ad esempio 2026");
  const calendar = JSON.parse(await readFile(new URL(`../content/sport-calendars/${year}-f1.json`, import.meta.url), "utf8"));
  const target = new URL(`../content/sport-results/${year}-f1.json`, import.meta.url);
  const temporary = new URL(`../content/sport-results/.${year}-f1-${process.pid}.tmp`, import.meta.url);
  try {
    const next = await collectF1(calendar);
    const previous = await readFile(target, "utf8").then(JSON.parse, error => {
      if (error.code !== "ENOENT") throw error;
      return null;
    });
    if (previous?.throughRound > next.throughRound) throw Error("La fonte è regredita a un round precedente");
    await writeFile(temporary, JSON.stringify(next, null, 2) + "\n", { flag: "wx" });
    await rename(temporary, target);
    console.log(`Snapshot F1 ${year} verificato fino al round ${next.throughRound}`);
  } finally {
    await rm(temporary, { force: true });
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await main();
