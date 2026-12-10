from fastapi import FastAPI, APIRouter, HTTPException, Response, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime, timezone
import os
import logging
from pathlib import Path

from seed_data import ARTICLES, AUTHORS, CATEGORIES, TICKER_ITEMS
from sports_data import CHAMPIONSHIPS, F1_EVENTS
from f1_data import refresh_f1, build_live_champ, cron_f1_refresh_handler, get_race_weekend, build_season_review, SEASON as F1_SEASON
from ocb_data import SERIES as OCB_SERIES, build_ocb_champ, refresh_ocb, cron_ocb_refresh_handler

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

SITE_URL = os.environ.get("SITE_URL", "https://theroomgarage.it").rstrip("/")

app = FastAPI(title="The Room Garage API")
api_router = APIRouter(prefix="/api")

WORDS_PER_MINUTE = 200


def with_read_time(doc):
    if doc.get("kind") == "video" and doc.get("duration"):
        minutes, seconds = doc["duration"].split(":")
        doc["read_time"] = f"{int(minutes) + (1 if int(seconds) >= 30 else 0)} min"
        return doc
    body = doc.get("body") or {}
    words = len(" ".join(body.get("it", [])).split())
    if words:
        doc["read_time"] = f"{max(1, round(words / WORDS_PER_MINUTE))} min"
    return doc


def with_progress(champ, include_events=True):
    today = datetime.now(timezone.utc).date().isoformat()
    events = champ["events"]
    past = [e for e in events if e["end"] < today]
    future = [e for e in events if e["end"] >= today]
    out = {k: v for k, v in champ.items() if k != "events"}
    out["events_count"] = len(events)
    out["last_event"] = past[-1] if past else None
    out["next_event"] = future[0] if future else None
    out["season_concluded"] = bool(events) and not future
    if include_events:
        out["events"] = events
    return out


class NewsletterSubscribe(BaseModel):
    email: EmailStr
    consent: bool


@api_router.get("/")
async def root():
    return {
        "service": "theroomgarage-api",
        "brand": "The Room Garage",
        "domain": "TheRoomGarage.it",
        "macro_area": "SPORT",
        "publisher": "CLDIVULGO",
    }


@api_router.get("/articles")
async def list_articles(
    category: Optional[str] = None,
    kind: Optional[str] = None,
    author: Optional[str] = None,
    featured: Optional[bool] = None,
    limit: int = 50,
):
    query = {}
    if category:
        query["category"] = category
    if kind:
        query["kind"] = kind
    if author:
        query["author"] = author
    if featured is not None:
        query["featured"] = featured
    docs = await db.articles.find(query, {"_id": 0}).sort("published_at", -1).to_list(limit)
    return {"articles": [with_read_time(d) for d in docs]}


@api_router.get("/articles/{slug}")
async def get_article(slug: str):
    doc = await db.articles.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Article not found")
    return with_read_time(doc)


@api_router.get("/authors")
async def list_authors():
    return {"authors": AUTHORS}


@api_router.get("/authors/{slug}")
async def get_author(slug: str):
    author = next((a for a in AUTHORS if a["slug"] == slug), None)
    if not author:
        raise HTTPException(status_code=404, detail="Author not found")
    articles = await db.articles.find({"author": author["name"]}, {"_id": 0}).sort("published_at", -1).to_list(50)
    return {"author": author, "articles": [with_read_time(a) for a in articles]}


@api_router.get("/categories")
async def get_categories():
    return {"categories": CATEGORIES}


@api_router.get("/championships")
async def list_championships():
    return {"championships": [with_progress(c, include_events=False) for c in CHAMPIONSHIPS]}


@api_router.get("/championships/{slug}")
async def get_championship(slug: str):
    champ = next((c for c in CHAMPIONSHIPS if c["slug"] == slug), None)
    if not champ:
        raise HTTPException(status_code=404, detail="Championship not found")
    if slug == "f1":
        docs = {d["key"]: d async for d in db.f1_cache.find({})}
        live = build_live_champ(docs)
        if live:
            merged = {**champ}
            for key in ("events", "standings", "last_result"):
                if key in live:
                    merged[key] = live[key]
            merged["source"] = {"label": live["live"]["label"], "url": live["live"]["url"]}
            out = with_progress(merged)
            out["live"] = live["live"]
            return out
    if slug in OCB_SERIES:
        docs = {d["key"]: d async for d in db.ocb_cache.find({"key": {"$regex": f"^{slug}:"}})}
        live = build_ocb_champ(docs, slug)
        if live:
            merged = {**champ}
            for key in ("events", "standings", "last_result"):
                if key in live:
                    merged[key] = live[key]
            merged["source"] = {"label": live["live"]["label"], "url": live["live"]["url"]}
            out = with_progress(merged)
            out["live"] = live["live"]
            return out
    return with_progress(champ)


@api_router.post("/cron/f1-refresh")
async def cron_f1_refresh(request: Request):
    return await cron_f1_refresh_handler(request, db)


@api_router.post("/cron/ocb-refresh")
async def cron_ocb_refresh(request: Request):
    return await cron_ocb_refresh_handler(request, db)


@api_router.get("/f1/season/{year}")
async def get_f1_season(year: int):
    if year != F1_SEASON:
        raise HTTPException(status_code=404, detail="Season not found")
    docs = {d["key"]: d async for d in db.f1_cache.find({})}
    review = build_season_review(docs)
    if not review:
        raise HTTPException(status_code=503, detail="Season data not available")
    return review


@api_router.get("/f1/races/{round_num}")
async def get_f1_race(round_num: int):
    if round_num < 1 or round_num > len(F1_EVENTS):
        raise HTTPException(status_code=404, detail="Round not found")
    ev = F1_EVENTS[round_num - 1]
    base = {
        "round": round_num,
        "name": ev["name"],
        "circuit": ev["circuit"],
        "country": ev["country"],
        "start": ev["start"],
        "end": ev["end"],
        "source": {"label": "Jolpica-F1", "url": "https://jolpi.ca", "license": "CC BY-NC-SA 4.0"},
    }
    weekend = await get_race_weekend(db, round_num)
    if not weekend:
        return {**base, "sessions": [], "stale": False, "updated": None}
    return {**base, **weekend}


@api_router.get("/podcast/episodes")
async def get_podcast_episodes():
    docs = await db.podcast_episodes.find({}, {"_id": 0}).sort("published_at", -1).to_list(100)
    return {"episodes": docs}


def build_rss(docs, title, description):
    from email.utils import format_datetime
    from xml.sax.saxutils import escape

    items = []
    for d in docs:
        item_title = escape(d["title"]["it"])
        link = f"{SITE_URL}/articolo/{d['slug']}"
        desc = escape(d["excerpt"]["it"])
        pub = datetime.fromisoformat(d["published_at"])
        if pub.tzinfo is None:
            pub = pub.replace(tzinfo=timezone.utc)
        items.append(
            f"<item><title>{item_title}</title><link>{link}</link>"
            f"<guid isPermaLink=\"true\">{link}</guid>"
            f"<description>{desc}</description>"
            f"<category>{escape(d['category'])}</category>"
            f"<pubDate>{format_datetime(pub)}</pubDate></item>"
        )
    return (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<rss version="2.0"><channel>'
        f"<title>{escape(title)}</title>"
        f"<link>{SITE_URL}/</link>"
        f"<description>{escape(description)}</description>"
        "<language>it</language>"
        + "".join(items)
        + "</channel></rss>"
    )


RSS_SECTIONS = {
    "f1": {
        "categories": ["f1"],
        "title": "The Room Garage — Formula 1",
        "desc": "Formula 1: analisi tecniche, telemetria e dossier — The Room Garage.",
    },
    "motorsport": {
        "categories": ["motogp", "wec", "rally", "formule-minori", "motobike"],
        "title": "The Room Garage — Motorsport",
        "desc": "MotoGP, endurance, rally e corse: la copertura motorsport di The Room Garage.",
    },
    "automotive": {
        "categories": ["automotive"],
        "title": "The Room Garage — Automotive",
        "desc": "Supercar, prove su strada e cultura automotive — The Room Garage.",
    },
}


@api_router.get("/rss.xml")
async def rss_feed():
    docs = await db.articles.find({}, {"_id": 0}).sort("published_at", -1).to_list(20)
    xml = build_rss(
        docs,
        "The Room Garage",
        "Formula 1, motorsport e cultura automotive — The Room Garage, brand editoriale dell'area SPORT pubblicato da CLDIVULGO.",
    )
    return Response(content=xml, media_type="application/rss+xml; charset=utf-8")


@api_router.get("/rss/{section}.xml")
async def rss_section_feed(section: str):
    cfg = RSS_SECTIONS.get(section)
    if not cfg:
        raise HTTPException(status_code=404, detail="Unknown feed section")
    docs = (
        await db.articles.find({"category": {"$in": cfg["categories"]}}, {"_id": 0})
        .sort("published_at", -1)
        .to_list(20)
    )
    return Response(content=build_rss(docs, cfg["title"], cfg["desc"]), media_type="application/rss+xml; charset=utf-8")


@api_router.get("/podcast/feed.xml")
async def podcast_feed():
    from email.utils import format_datetime
    from xml.sax.saxutils import escape

    episodes = await db.podcast_episodes.find({}, {"_id": 0}).sort("published_at", -1).to_list(100)

    owner_email = os.environ.get("PODCAST_OWNER_EMAIL")
    cover_url = os.environ.get("PODCAST_COVER_URL")

    channel_extra = [
        '<itunes:author>The Room Garage</itunes:author>',
        '<itunes:summary>Il podcast di The Room Garage: voci, analisi e storie dal motorsport. Brand editoriale dell\'area SPORT pubblicato da CLDIVULGO.</itunes:summary>',
        '<itunes:category text="Sports"><itunes:category text="Motor Sports"/></itunes:category>',
        '<itunes:explicit>false</itunes:explicit>',
        '<itunes:type>episodic</itunes:type>',
    ]
    if owner_email:
        channel_extra.append(
            f'<itunes:owner><itunes:name>The Room Garage</itunes:name><itunes:email>{escape(owner_email)}</itunes:email></itunes:owner>'
        )
    if cover_url:
        channel_extra.append(f'<itunes:image href="{escape(cover_url)}"/>')

    items = []
    for ep in episodes:
        link = f"{SITE_URL}/podcast"
        pub = datetime.fromisoformat(ep["published_at"])
        if pub.tzinfo is None:
            pub = pub.replace(tzinfo=timezone.utc)
        parts = [
            f"<title>{escape(ep['title']['it'])}</title>",
            f"<link>{link}</link>",
            f'<guid isPermaLink="false">trg-podcast-{escape(ep["slug"])}</guid>',
            f"<description>{escape(ep['description']['it'])}</description>",
            f"<pubDate>{format_datetime(pub)}</pubDate>",
            f'<enclosure url="{escape(ep["audio_url"])}" length="{ep.get("audio_length", 0)}" type="audio/mpeg"/>',
            f'<itunes:duration>{escape(ep.get("duration", ""))}</itunes:duration>',
            "<itunes:explicit>false</itunes:explicit>",
        ]
        if ep.get("episode_number"):
            parts.append(f"<itunes:episode>{ep['episode_number']}</itunes:episode>")
        if ep.get("season"):
            parts.append(f"<itunes:season>{ep['season']}</itunes:season>")
        if cover_url:
            parts.append(f'<itunes:image href="{escape(cover_url)}"/>')
        items.append("<item>" + "".join(parts) + "</item>")

    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:content="http://purl.org/rss/1.0/modules/content/">'
        "<channel>"
        "<title>The Room Garage Podcast</title>"
        f"<link>{SITE_URL}/podcast</link>"
        "<description>Il podcast di The Room Garage: voci, analisi e storie dal motorsport.</description>"
        "<language>it</language>"
        + "".join(channel_extra)
        + "".join(items)
        + "</channel></rss>"
    )
    return Response(content=xml, media_type="application/rss+xml; charset=utf-8")


@api_router.get("/ticker")
async def get_ticker():
    return {"items": TICKER_ITEMS}


@api_router.post("/newsletter/subscribe")
async def subscribe_newsletter(payload: NewsletterSubscribe):
    if not payload.consent:
        raise HTTPException(status_code=422, detail="Privacy consent is required")
    email = payload.email.lower()
    await db.newsletter_subscribers.update_one(
        {"email": email},
        {
            "$set": {
                "email": email,
                "consent": True,
                "subscribed_at": datetime.now(timezone.utc).isoformat(),
            }
        },
        upsert=True,
    )
    return {"status": "subscribed", "email": email}


# Names previously used as demo bylines; migrated once to the collective byline.
RETIRED_DEMO_BYLINES = [
    "Marco Riva",
    "Elena Valli",
    "Luca Sartori",
    "Giulia Ferrero",
    "Andrea Gatti",
    "Sara Colombo",
]

# Editorial category remap applied to already-seeded databases.
CATEGORY_REMAP = {
    "le-mans-alba-tertre-rouge": "wec",
    "paddock-borgo-panigale": "motogp",
}


@app.on_event("startup")
async def seed_content():
    if await db.articles.count_documents({}) == 0:
        await db.articles.insert_many(ARTICLES)
    else:
        for article in ARTICLES:
            if "body" in article:
                await db.articles.update_one(
                    {"slug": article["slug"], "body": {"$exists": False}},
                    {"$set": {"body": article["body"]}},
                )
    await db.articles.update_many(
        {"author": {"$in": RETIRED_DEMO_BYLINES}},
        {"$set": {"author": "La Redazione", "author_role": {"it": "The Room Garage", "en": "The Room Garage"}}},
    )
    for slug, category in CATEGORY_REMAP.items():
        await db.articles.update_one({"slug": slug}, {"$set": {"category": category}})
    await db.f1_cache.create_index("key", unique=True)
    await db.ocb_cache.create_index("key", unique=True)
    await db.cron_runs.create_index("run_id", unique=True)
    if await db.f1_cache.count_documents({}) == 0:
        import asyncio

        asyncio.create_task(refresh_f1(db))


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
