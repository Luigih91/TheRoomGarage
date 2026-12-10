# Live Formula 1 data layer — Jolpica-F1 (api.jolpi.ca, Ergast-compatible).
# Data license: CC BY-NC-SA 4.0 (non-commercial use, attribution required).
# Only valid, non-empty payloads overwrite the MongoDB cache; on upstream
# failure the last valid document is kept and flagged as stale.

import asyncio
import logging
import os
import secrets
from datetime import datetime, timezone, timedelta

import httpx
from fastapi import HTTPException

from sports_data import F1_EVENTS

BASE = "https://api.jolpi.ca/ergast/f1"
SEASON = 2026
USER_AGENT = "TheRoomGarage/1.0 (+https://theroomgarage.it; non-commercial editorial)"
STALE_AFTER = timedelta(hours=12)
SOURCE_LABEL = "Jolpica-F1"
SOURCE_URL = "https://jolpi.ca"
LICENSE = "CC BY-NC-SA 4.0"

log = logging.getLogger("f1_data")


def _now():
    return datetime.now(timezone.utc)


def _races(payload):
    return payload.get("MRData", {}).get("RaceTable", {}).get("Races") or []


def _standings_list(payload):
    lists = payload.get("MRData", {}).get("StandingsTable", {}).get("StandingsLists") or []
    return lists[0] if lists else {}


async def _fetch(client, path):
    resp = await client.get(f"{BASE}/{path}", params={"limit": 100}, timeout=15)
    if resp.status_code == 429:
        raise RuntimeError("jolpica rate limit reached")
    resp.raise_for_status()
    return resp.json()


async def _store(db, client, report, key, path, has_data):
    try:
        data = await _fetch(client, path)
        if not has_data(data):
            report["empty"].append(key)
            return None
        await db.f1_cache.update_one(
            {"key": key},
            {"$set": {"key": key, "data": data, "upstream": f"{BASE}/{path}", "fetched_at": _now()}},
            upsert=True,
        )
        report["ok"].append(key)
        return data
    except Exception as exc:
        report["failed"].append(key)
        log.warning("jolpica fetch failed for %s: %s", key, exc)
        return None
    finally:
        await asyncio.sleep(0.35)  # stay under the 4 req/s upstream burst limit


async def refresh_f1(db):
    """Fetch calendar, standings and per-round results; never overwrite a
    valid cached document with an empty or failed response."""
    report = {"ok": [], "empty": [], "failed": [], "at": _now().isoformat()}
    async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT, "Accept": "application/json"}) as client:
        await _store(db, client, report, f"calendar:{SEASON}", f"{SEASON}/races/", _races)
        drivers = await _store(db, client, report, f"drivers:{SEASON}", f"{SEASON}/driverstandings/",
                               lambda d: _standings_list(d).get("DriverStandings"))
        await _store(db, client, report, f"constructors:{SEASON}", f"{SEASON}/constructorstandings/",
                     lambda d: _standings_list(d).get("ConstructorStandings"))
        if not drivers:
            cached = await db.f1_cache.find_one({"key": f"drivers:{SEASON}"})
            drivers = cached["data"] if cached else None
        last_round = int(_standings_list(drivers).get("round", 0) or 0) if drivers else 0
        for rnd in range(1, last_round + 1):
            await _store(db, client, report, f"results:{SEASON}:{rnd}", f"{SEASON}/{rnd}/results/",
                         lambda d: bool(_races(d) and _races(d)[0].get("Results")))
        next_round = last_round + 1
        if next_round <= len(F1_EVENTS):
            await _store(db, client, report, f"qualifying:{SEASON}:{next_round}", f"{SEASON}/{next_round}/qualifying/",
                         lambda d: bool(_races(d) and _races(d)[0].get("QualifyingResults")))
    log.info("f1 refresh: %s ok, %s empty, %s failed", len(report["ok"]), len(report["empty"]), len(report["failed"]))
    return report


def _name_it(rnd, fallback):
    idx = rnd - 1
    if 0 <= idx < len(F1_EVENTS):
        return F1_EVENTS[idx]["name"]["it"]
    return fallback


def _driver_name(d):
    return f"{d.get('givenName', '')} {d.get('familyName', '')}".strip()


def _points(p):
    f = float(p)
    return int(f) if f.is_integer() else f


def build_live_champ(docs):
    """docs: {key: cache_doc}. Returns live fields for the F1 championship,
    or None when no cached data exists (caller keeps the static fallback)."""
    if f"calendar:{SEASON}" not in docs and f"drivers:{SEASON}" not in docs:
        return None
    core_prefixes = ("calendar:", "drivers:", "constructors:", "results:")
    fetched = [d["fetched_at"] for k, d in docs.items() if k.startswith(core_prefixes) and d.get("fetched_at")]
    fetched = [f if f.tzinfo else f.replace(tzinfo=timezone.utc) for f in fetched]
    oldest = min(fetched) if fetched else None
    stale = bool(oldest and _now() - oldest > STALE_AFTER)
    live = {
        "label": SOURCE_LABEL,
        "url": SOURCE_URL,
        "license": LICENSE,
        "updated": oldest.isoformat() if oldest else None,
        "stale": stale,
    }
    out = {"live": live}

    cal_doc = docs.get(f"calendar:{SEASON}")
    if cal_doc:
        events = []
        for race in _races(cal_doc["data"]):
            rnd = int(race["round"])
            ev = {
                "name": {"it": _name_it(rnd, race["raceName"]), "en": race["raceName"]},
                "circuit": race["Circuit"]["circuitName"],
                "country": race["Circuit"]["Location"]["country"],
                "start": (race.get("FirstPractice") or {}).get("date") or race["date"],
                "end": race["date"],
                "round": rnd,
            }
            res_doc = docs.get(f"results:{SEASON}:{rnd}")
            if res_doc:
                races = _races(res_doc["data"])
                if races and races[0].get("Results"):
                    win = races[0]["Results"][0]
                    ev["result"] = {"winner": _driver_name(win["Driver"]), "team": win["Constructor"]["name"]}
            events.append(ev)
        out["events"] = events

    tables = []
    drv_doc = docs.get(f"drivers:{SEASON}")
    if drv_doc:
        standings = _standings_list(drv_doc["data"]).get("DriverStandings") or []
        if standings:
            tables.append({
                "title": {"it": "Classifica piloti", "en": "Drivers' standings"},
                "source": f"{SOURCE_LABEL} · {LICENSE}",
                "source_url": SOURCE_URL,
                "updated": drv_doc["fetched_at"].isoformat(),
                "rows": [
                    {"pos": int(s["position"]), "name": _driver_name(s["Driver"]),
                     "detail": (s.get("Constructors") or [{}])[-1].get("name", ""),
                     "points": _points(s["points"])}
                    for s in standings
                ],
            })
    con_doc = docs.get(f"constructors:{SEASON}")
    if con_doc:
        standings = _standings_list(con_doc["data"]).get("ConstructorStandings") or []
        if standings:
            tables.append({
                "title": {"it": "Classifica costruttori", "en": "Constructors' standings"},
                "source": f"{SOURCE_LABEL} · {LICENSE}",
                "source_url": SOURCE_URL,
                "updated": con_doc["fetched_at"].isoformat(),
                "rows": [
                    {"pos": int(s["position"]), "name": s["Constructor"]["name"],
                     "detail": s["Constructor"].get("nationality", ""),
                     "points": _points(s["points"])}
                    for s in standings
                ],
            })
    if tables:
        out["standings"] = tables

    if drv_doc:
        next_round = int(_standings_list(drv_doc["data"]).get("round", 0) or 0) + 1
        qdoc = docs.get(f"qualifying:{SEASON}:{next_round}")
        if qdoc and out.get("events"):
            qraces = _races(qdoc["data"])
            if qraces and qraces[0].get("QualifyingResults"):
                grid = {
                    "rows": [
                        {"pos": int(q["position"]), "name": _driver_name(q["Driver"]),
                         "team": q["Constructor"]["name"]}
                        for q in qraces[0]["QualifyingResults"]
                    ],
                    "source": f"{SOURCE_LABEL} · {LICENSE}",
                    "source_url": SOURCE_URL,
                    "updated": qdoc["fetched_at"].isoformat(),
                }
                for ev in out["events"]:
                    if ev.get("round") == next_round:
                        ev["grid"] = grid
                        break

    if drv_doc:
        last_round = int(_standings_list(drv_doc["data"]).get("round", 0) or 0)
        res_doc = docs.get(f"results:{SEASON}:{last_round}")
        if res_doc:
            races = _races(res_doc["data"])
            if races and races[0].get("Results"):
                out["last_result"] = {
                    "source": f"{SOURCE_LABEL} · {LICENSE}",
                    "source_url": SOURCE_URL,
                    "updated": res_doc["fetched_at"].isoformat(),
                    "podium": [
                        {"pos": int(r["position"]), "name": _driver_name(r["Driver"]),
                         "detail": r["Constructor"]["name"]}
                        for r in races[0]["Results"][:3]
                    ],
                    "note": None,
                }
    return out


async def cron_f1_refresh_handler(request, db):
    # Cron endpoints must ack 2xx immediately; enqueue/background the actual work.
    secret = os.environ.get("WEBHOOK_CRON_SECRET", "")
    auth = request.headers.get("authorization", "")
    if not secret or not secrets.compare_digest(auth, f"Bearer {secret}"):
        raise HTTPException(status_code=401, detail="unauthorized")
    run_id = request.headers.get("x-webhook-id") or f"manual-{_now().isoformat()}"
    res = await db.cron_runs.update_one(
        {"run_id": run_id},
        {"$setOnInsert": {"run_id": run_id, "at": _now()}},
        upsert=True,
    )
    if res.upserted_id is None:
        return {"accepted": True, "duplicate": True}
    asyncio.create_task(refresh_f1(db))
    return {"accepted": True, "run_id": run_id}


ALPHA_BASE = "https://api.jolpi.ca/f1/alpha"
SESSION_ORDER = ["FP1", "FP2", "FP3", "SQ", "SR", "Q", "R"]
WEEKEND_REFRESH = timedelta(hours=6)
FINAL_REFRESH = timedelta(days=7)
ROUNDS_REFRESH = timedelta(days=7)


def _as_utc(dt):
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


async def _alpha_get(client, path):
    resp = await client.get(f"{ALPHA_BASE}{path}", timeout=15)
    if resp.status_code == 429:
        raise RuntimeError("jolpica rate limit reached")
    if resp.status_code in (400, 404):
        return None
    resp.raise_for_status()
    return resp.json().get("data")


async def _round_id_map(db, client):
    key = f"rounds:{SEASON}"
    doc = await db.f1_cache.find_one({"key": key})
    if doc and _now() - _as_utc(doc["fetched_at"]) < ROUNDS_REFRESH:
        return doc["data"]
    data = await _alpha_get(client, f"/core/rounds/?year={SEASON}")
    rounds = {str(r["number"]): r["id"] for r in (data or []) if r.get("number") and not r.get("is_cancelled")}
    if rounds:
        await db.f1_cache.update_one({"key": key}, {"$set": {"key": key, "data": rounds, "fetched_at": _now()}}, upsert=True)
        return rounds
    return doc["data"] if doc else {}


def _session_rows(code, data):
    rows = []
    for item in (data or {}).get("results") or []:
        driver = item.get("driver") or {}
        team = item.get("team") or {}
        comps = item.get("components") or {}
        value = item.get("time") or item.get("status") or ""
        if code in ("Q", "SQ"):
            value = ((comps.get("Q3") or comps.get("Q2") or comps.get("Q1")) or {}).get("time") or value
        rows.append({
            "pos": item.get("position"),
            "name": f"{driver.get('given_name', '')} {driver.get('family_name', '')}".strip(),
            "team": team.get("name", ""),
            "value": value,
            "points": item.get("points"),
            "grid": (comps.get("GRID") or {}).get("position"),
        })
    rows.sort(key=lambda r: (r["pos"] is None, r["pos"] or 999))
    return [r for r in rows if r["name"]]


def _weekend_payload(data, fetched_at, stale):
    return {"sessions": data["sessions"], "stale": stale, "updated": fetched_at.isoformat()}


async def get_race_weekend(db, round_num):
    """Full session results (FP/SQ/SR/Q/R) for one round, lazily cached.
    6h refresh while the race is not cached yet, 7 days once it is.
    Failures keep and flag the last valid cached copy."""
    key = f"weekend:{SEASON}:{round_num}"
    cached = await db.f1_cache.find_one({"key": key})
    if cached:
        has_race = any(s["code"] == "R" for s in cached["data"]["sessions"])
        ttl = FINAL_REFRESH if has_race else WEEKEND_REFRESH
        if _now() - _as_utc(cached["fetched_at"]) < ttl:
            return _weekend_payload(cached["data"], _as_utc(cached["fetched_at"]), False)
    try:
        async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT, "Accept": "application/json"}) as client:
            rounds = await _round_id_map(db, client)
            round_id = rounds.get(str(round_num))
            if not round_id:
                return None
            avail = await _alpha_get(client, f"/results/{round_id}/") or {}
            sessions = []
            for item in avail.get("available_results") or []:
                code = item.get("code")
                if code not in SESSION_ORDER:
                    continue
                sdata = await _alpha_get(client, f"/results/{round_id}/{code}/")
                await asyncio.sleep(0.35)  # stay under the 4 req/s upstream burst limit
                rows = _session_rows(code, sdata)
                if rows:
                    sessions.append({"code": code, "rows": rows})
            sessions.sort(key=lambda s: SESSION_ORDER.index(s["code"]))
            if sessions:
                payload = {"sessions": sessions}
                now = _now()
                await db.f1_cache.update_one(
                    {"key": key},
                    {"$set": {"key": key, "data": payload, "fetched_at": now, "upstream": f"{ALPHA_BASE}/results/{round_id}/"}},
                    upsert=True,
                )
                return _weekend_payload(payload, now, False)
    except Exception as exc:
        log.warning("race weekend fetch failed for round %s: %s", round_num, exc)
    if cached:
        return _weekend_payload(cached["data"], _as_utc(cached["fetched_at"]), True)
    return None


def build_season_review(docs):
    """End-of-season review built entirely from the cached Jolpica data:
    per-round podium + fastest lap, wins/podiums statistics and final tables."""
    cal_doc = docs.get(f"calendar:{SEASON}")
    drv_doc = docs.get(f"drivers:{SEASON}")
    con_doc = docs.get(f"constructors:{SEASON}")
    if not cal_doc or not drv_doc:
        return None

    rounds = []
    wins_d, podiums_d, wins_t = {}, {}, {}
    for race in _races(cal_doc["data"]):
        rnd = int(race["round"])
        entry = {
            "round": rnd,
            "name": {"it": _name_it(rnd, race["raceName"]), "en": race["raceName"]},
            "circuit": race["Circuit"]["circuitName"],
            "country": race["Circuit"]["Location"]["country"],
            "start": (race.get("FirstPractice") or {}).get("date") or race["date"],
            "end": race["date"],
        }
        res_doc = docs.get(f"results:{SEASON}:{rnd}")
        if res_doc:
            races = _races(res_doc["data"])
            if races and races[0].get("Results"):
                results = races[0]["Results"]
                podium = [
                    {"pos": int(r["position"]), "name": _driver_name(r["Driver"]), "team": r["Constructor"]["name"]}
                    for r in results[:3]
                ]
                entry["podium"] = podium
                fl = next((r for r in results if r.get("FastestLap", {}).get("rank") == "1"), None)
                if fl:
                    entry["fastest_lap"] = {"name": _driver_name(fl["Driver"]), "time": fl["FastestLap"]["Time"]["time"]}
                winner = podium[0]
                wins_d[winner["name"]] = wins_d.get(winner["name"], 0) + 1
                wins_t[winner["team"]] = wins_t.get(winner["team"], 0) + 1
                for p in podium:
                    podiums_d[p["name"]] = podiums_d.get(p["name"], 0) + 1
        rounds.append(entry)

    drv_standings = _standings_list(drv_doc["data"]).get("DriverStandings") or []
    con_standings = _standings_list(con_doc["data"]).get("ConstructorStandings") or [] if con_doc else []
    stats = {
        "races": sum(1 for r in rounds if "podium" in r),
        "different_winners": len(wins_d),
        "champion": {
            "name": _driver_name(drv_standings[0]["Driver"]),
            "team": (drv_standings[0].get("Constructors") or [{}])[-1].get("name", ""),
            "points": _points(drv_standings[0]["points"]),
        } if drv_standings else None,
        "team_champion": {
            "name": con_standings[0]["Constructor"]["name"],
            "points": _points(con_standings[0]["points"]),
        } if con_standings else None,
    }

    tables = []
    if drv_standings:
        tables.append({
            "title": {"it": "Classifica finale piloti", "en": "Final drivers' standings"},
            "source": f"{SOURCE_LABEL} · {LICENSE}",
            "source_url": SOURCE_URL,
            "updated": _as_utc(drv_doc["fetched_at"]).isoformat(),
            "rows": [
                {"pos": int(s["position"]), "name": _driver_name(s["Driver"]),
                 "detail": (s.get("Constructors") or [{}])[-1].get("name", ""),
                 "points": _points(s["points"])}
                for s in drv_standings
            ],
        })
    if con_standings:
        tables.append({
            "title": {"it": "Classifica finale costruttori", "en": "Final constructors' standings"},
            "source": f"{SOURCE_LABEL} · {LICENSE}",
            "source_url": SOURCE_URL,
            "updated": _as_utc(con_doc["fetched_at"]).isoformat(),
            "rows": [
                {"pos": int(s["position"]), "name": s["Constructor"]["name"],
                 "detail": s["Constructor"].get("nationality", ""),
                 "points": _points(s["points"])}
                for s in con_standings
            ],
        })

    core_prefixes = ("calendar:", "drivers:", "constructors:", "results:")
    fetched = [_as_utc(d["fetched_at"]) for k, d in docs.items() if k.startswith(core_prefixes) and d.get("fetched_at")]
    oldest = min(fetched) if fetched else None
    return {
        "season": SEASON,
        "rounds": rounds,
        "stats": stats,
        "wins_drivers": sorted(
            ({"name": k, "wins": v, "podiums": podiums_d.get(k, 0)} for k, v in wins_d.items()),
            key=lambda x: (-x["wins"], -x["podiums"], x["name"]),
        ),
        "wins_teams": sorted(({"name": k, "wins": v} for k, v in wins_t.items()), key=lambda x: (-x["wins"], x["name"])),
        "standings": tables,
        "live": {
            "label": SOURCE_LABEL,
            "url": SOURCE_URL,
            "license": LICENSE,
            "updated": oldest.isoformat() if oldest else None,
            "stale": bool(oldest and _now() - oldest > STALE_AFTER),
        },
    }
