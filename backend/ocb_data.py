# Blacktop Data (Orange Cat Blacktop) provider module — PREPARATION ONLY.
# Public docs verified at ocblacktop.com/api on 2026-10-16:
# - Base URL: https://api.ocblacktop.com, auth via `x-api-key` header
# - Verified endpoints: /v1/moto-gp/events, /v1/moto2/events, /v1/moto3/events,
#   /v1/wec/events, /v1/wrc/events, /v1/{sport}/standings/drivers,
#   /v1/{sport}/standings/teams, /v1/wec/standings (Hypercar & LMGT3 tables),
#   /v1/{sport}/events/{eventId}/sessions/{sessionId}/results
# - Free tier: 7,500 requests/month, 60 requests/minute, server-side only,
#   non-commercial/prototyping use.
#
# ACTIVATION GATES (both required before any live request):
# 1. BLACKTOP_API_KEY set in backend/.env (never in code, frontend or logs)
# 2. Explicit user authorization — OCB states API access does NOT grant rights
#    in the underlying championship data; public display/redistribution may
#    require clearance from the championship rights holders.
# While disabled this module never calls the provider and the site keeps
# serving the verified static calendars + "Dati in aggiornamento".

import asyncio
import logging
import os
import secrets
from datetime import datetime, timezone, timedelta

import httpx
from fastapi import HTTPException

BASE = os.environ.get("OCB_BASE_URL", "https://api.ocblacktop.com").rstrip("/")
SEASON = 2026
SOURCE_LABEL = "Blacktop Data"
SOURCE_URL = "https://ocblacktop.com"
STALE_AFTER = timedelta(hours=12)
USER_AGENT = "TheRoomGarage/1.0 (+https://theroomgarage.it; non-commercial editorial)"

SERIES = {
    "motogp": "moto-gp",
    "moto2": "moto2",
    "moto3": "moto3",
    "wec": "wec",
    "wrc": "wrc",
}

log = logging.getLogger("ocb_data")


def _now():
    return datetime.now(timezone.utc)


def is_enabled():
    return bool(os.environ.get("BLACKTOP_API_KEY"))


async def _fetch(client, path, params=None):
    resp = await client.get(
        f"{BASE}{path}",
        params=params or {},
        headers={"x-api-key": os.environ["BLACKTOP_API_KEY"], "Accept": "application/json"},
        timeout=15,
    )
    if resp.status_code == 429:
        raise RuntimeError("blacktop rate limit reached")
    resp.raise_for_status()
    return resp.json()


async def _store(db, client, report, key, path, has_data, params=None):
    try:
        data = await _fetch(client, path, params)
        if not has_data(data):
            report["empty"].append(key)
            return None
        await db.ocb_cache.update_one(
            {"key": key},
            {"$set": {"key": key, "data": data, "upstream": f"{BASE}{path}", "fetched_at": _now()}},
            upsert=True,
        )
        report["ok"].append(key)
        return data
    except Exception as exc:
        report["failed"].append(key)
        log.warning("blacktop fetch failed for %s: %s", key, exc)
        return None
    finally:
        await asyncio.sleep(0.5)  # well under the 60 req/min free-tier limit


async def refresh_ocb(db):
    """Fetch events + standings for MotoGP/Moto2/Moto3/WEC/WRC into ocb_cache.
    No-op (no upstream request at all) while the integration is disabled.
    Only valid, non-empty payloads overwrite cached documents."""
    if not is_enabled():
        log.info("blacktop refresh skipped: integration disabled (no API key)")
        return {"disabled": True}
    report = {"ok": [], "empty": [], "failed": [], "at": _now().isoformat()}
    async with httpx.AsyncClient(headers={"User-Agent": USER_AGENT}) as client:
        for slug, sport in SERIES.items():
            await _store(db, client, report, f"{slug}:events", f"/v1/{sport}/events",
                         lambda d: isinstance(d, dict) and any(d.get(k) for k in ("upcoming", "events", "results")),
                         params={"year": SEASON})
            standings_path = "/v1/wec/standings" if sport == "wec" else f"/v1/{sport}/standings/drivers"
            await _store(db, client, report, f"{slug}:standings", standings_path,
                         lambda d: isinstance(d, dict) and bool(d),
                         params={"year": SEASON})
    log.info("blacktop refresh: %s ok, %s empty, %s failed", len(report["ok"]), len(report["empty"]), len(report["failed"]))
    return report


def _as_utc(dt):
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def _map_events(items):
    """Map the documented events shape (id, name, dateStart, dateEnd,
    location.name, location.country.name) to the championship event model."""
    events = []
    for item in items:
        loc = item.get("location") or {}
        events.append({
            "name": {"it": item.get("name", ""), "en": item.get("name", "")},
            "circuit": loc.get("name", ""),
            "country": (loc.get("country") or {}).get("name", ""),
            "start": (item.get("dateStart") or "")[:10],
            "end": (item.get("dateEnd") or item.get("dateStart") or "")[:10],
            "external_id": item.get("id"),
        })
    return [e for e in events if e["start"]]


def _map_standings_rows(payload):
    """Tolerant normalizer for standings payloads. The exact field layout is
    only verifiable with a live key: at activation, compare against a real
    response and adjust here if rows do not appear."""
    candidates = []
    for key in ("standings", "drivers", "rows", "results", "tables"):
        value = payload.get(key)
        if isinstance(value, list) and value:
            candidates = value
            break
    rows = []
    for item in candidates:
        if not isinstance(item, dict):
            continue
        name = item.get("name") or item.get("driver") or item.get("driverName")
        if isinstance(name, dict):
            name = " ".join(str(name.get(k, "")) for k in ("firstName", "lastName")).strip()
        pos = item.get("position") or item.get("pos") or item.get("rank")
        points = item.get("points")
        if name and pos is not None and points is not None:
            rows.append({
                "pos": int(pos),
                "name": str(name),
                "detail": str(item.get("team") or item.get("teamName") or ""),
                "points": points,
            })
    rows.sort(key=lambda r: r["pos"])
    return rows


def build_ocb_champ(docs, slug):
    """docs: {key: cache_doc} for one series. Returns live fields or None so
    the caller keeps the static verified fallback when no cache exists."""
    ev_doc = docs.get(f"{slug}:events")
    st_doc = docs.get(f"{slug}:standings")
    if not ev_doc and not st_doc:
        return None
    fetched = [_as_utc(d["fetched_at"]) for d in docs.values() if d.get("fetched_at")]
    oldest = min(fetched) if fetched else None
    live = {
        "label": SOURCE_LABEL,
        "url": SOURCE_URL,
        "license": "termini da confermare all'attivazione",
        "updated": oldest.isoformat() if oldest else None,
        "stale": bool(oldest and _now() - oldest > STALE_AFTER),
    }
    out = {"live": live}

    if ev_doc:
        payload = ev_doc["data"]
        items = []
        for key in ("upcoming", "events", "results"):
            if isinstance(payload.get(key), list):
                items = payload[key]
                break
        events = _map_events(items)
        if events:
            out["events"] = events

    if st_doc:
        rows = _map_standings_rows(st_doc["data"])
        if rows:
            out["standings"] = [{
                "title": {"it": "Classifica piloti", "en": "Drivers' standings"},
                "source": SOURCE_LABEL,
                "source_url": SOURCE_URL,
                "updated": _as_utc(st_doc["fetched_at"]).isoformat(),
                "rows": rows,
            }]
    return out


async def cron_ocb_refresh_handler(request, db):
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
    asyncio.create_task(refresh_ocb(db))
    return {"accepted": True, "run_id": run_id, "enabled": is_enabled()}
