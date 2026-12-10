#!/usr/bin/env python3
"""Inventario del commit originale e verifica degli asset esterni."""
import argparse
import concurrent.futures
import hashlib
import json
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit

BASE = "8e6e6826b0a98f77f0c4028d400fc94fb0e39bd2"
HERE = Path(__file__).resolve().parent
IMAGE = re.compile(r'https://images\.unsplash\.com/[^"\s)]+')
ROUTES = ["/", "/redazione", "/chi-siamo", "/podcast", "/stagione-2026",
          "/note-legali", "/privacy"]


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args])


def json_bytes(data):
    return (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode()


def unique_index(records):
    indexed = {record["slug"]: record for record in records}
    if len(indexed) != len(records):
        raise ValueError("Slug duplicato")
    return indexed


def inventory(repo):
    from tempfile import TemporaryDirectory

    def read(path):
        return git(repo, "show", f"{BASE}:{path}")

    paths = git(repo, "ls-tree", "-r", "--name-only", "-z", BASE).decode().split("\0")
    paths = sorted(path for path in paths if path)
    source = lambda path: read(path).decode()
    fallback_path = "frontend/src/data/fallback.js"
    # Esegue esclusivamente i seed del commit fissato, in una directory temporanea.
    with TemporaryDirectory() as work:
        for name in ("seed_data.py", "article_bodies.py", "sports_data.py"):
            (Path(work) / name).write_bytes(read(f"backend/{name}"))
        seed, championships = json.loads(subprocess.check_output(
            [sys.executable, "-IB", "-c",
             "import sys,json; sys.path.insert(0,sys.argv[1]); "
             "from seed_data import ARTICLES,AUTHORS,CATEGORIES,TICKER_ITEMS; "
             "from sports_data import CHAMPIONSHIPS; "
             "print(json.dumps([dict(articles=ARTICLES, authors=AUTHORS, "
             "categories=CATEGORIES,ticker=TICKER_ITEMS),CHAMPIONSHIPS]))", work]))
    fallback = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e",
         source(fallback_path) + "\nconsole.log(JSON.stringify(FALLBACK));"]))
    articles, variants = (unique_index(data["articles"]) for data in (seed, fallback))
    if len(articles) != 14 or len(variants) != 12 or variants.keys() - articles.keys():
        raise ValueError("Inventario editoriale diverso dal commit atteso")
    for record in articles.values():
        for field in ("title", "excerpt", "body"):
            if not all(record[field][lang] for lang in ("it", "en")):
                raise ValueError(f"{record['slug']}: {field} incompleto")
    for record in variants.values():
        for field in ("title", "excerpt"):
            if not all(record[field][lang] for lang in ("it", "en")):
                raise ValueError(f"{record['slug']}: fallback {field} incompleto")
    media = {}
    for path in paths:
        for url in set(IMAGE.findall(read(path).decode(errors="replace"))):
            media.setdefault(url, []).append(path)
    photos = []
    for url, origins in sorted(media.items()):
        photos.append({
            "url": url, "cdn_id": urlsplit(url).path.removeprefix("/"),
            "references": origins,
            "seed_slugs": [slug for slug, a in articles.items() if a.get("image_url") == url],
            "fallback_slugs": [slug for slug, a in variants.items() if a.get("image_url") == url],
            "provider": "Unsplash", "provider_license_url": "https://unsplash.com/license",
            "photo_page": None, "photographer": None, "rights_evidence": None,
            "status": "pending_permission"
        })
    visual_paths = [p for p in paths if p.startswith(("frontend/src/", "frontend/public/"))
                    or p in {"design_guidelines.json", "frontend/package.json",
                             "frontend/tailwind.config.js", "frontend/postcss.config.js",
                             "frontend/components.json", "frontend/craco.config.js",
                             "frontend/jsconfig.json"}]
    visual = {path: hashlib.sha256(read(path)).hexdigest() for path in visual_paths}
    year_2026_routes = [f"/gran-premio/{n}" for n in
                        range(1, len(next(c for c in championships if c["slug"] == "f1")["events"]) + 1)]
    return {
        "source_commit": BASE, "seed": seed, "fallback": fallback,
        "seed_only_slugs": sorted(articles.keys() - variants.keys()),
        "photos": photos, "visual_source_sha256": visual,
        "fonts": {family: f"https://github.com/google/fonts/blob/main/ofl/{directory}/OFL.txt"
                  for family, directory in [("Barlow Condensed", "barlowcondensed"),
                                            ("Cinzel", "cinzel"), ("IBM Plex Mono", "ibmplexmono"),
                                            ("Plus Jakarta Sans", "plusjakartasans")]},
        "championships": championships,
        "routes": ROUTES + ["/categoria/" + x["slug"] for x in seed["categories"]]
                  + ["/autore/" + x["slug"] for x in seed["authors"]]
                  + ["/articolo/" + slug for slug in articles] + year_2026_routes,
        "feeds": ["/api/rss.xml", "/api/rss/f1.xml", "/api/rss/motorsport.xml",
                  "/api/rss/automotive.xml", "/api/podcast/feed.xml"]
    }


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, message, headers, newurl):
        return None


def request(url, method):
    return urllib.request.build_opener(NoRedirect).open(
        urllib.request.Request(url, method=method, headers={"User-Agent": "TRG-archive/1.0"}),
        timeout=12)


def probe(url):
    try:
        with request(url, "HEAD") as result:
            return {"url": url, "http": result.status, "type": result.headers.get_content_type()}
    except urllib.error.HTTPError as error:
        return {"url": url, "http": error.code}
    except OSError as error:
        return {"url": url, "error": str(error)}


def approved_downloads(invent, approvals, dest):
    known = {item["url"] for item in invent["photos"]}
    required = ("photo_page", "photographer", "license", "rights_evidence", "approved_by")
    for url, record in approvals.items():
        if (url not in known or record.get("archive_authorized") is not True
                or any(not isinstance(record.get(key), str) or not record[key].strip()
                       for key in required)):
            raise ValueError(f"Approvazione incompleta o URL sconosciuto: {url}")
    if not approvals:
        print("Elenco autorizzazioni vuoto", file=sys.stderr)
        return
    results = []
    for url in sorted(approvals):
        with request(url, "GET") as response:
            if response.headers.get_content_type() != "image/jpeg":
                raise ValueError(f"Tipo immagine inatteso: {url}")
            data = response.read(25_000_001)
        if len(data) > 25_000_000 or not (data.startswith(b"\xff\xd8") and data.endswith(b"\xff\xd9")):
            raise ValueError(f"JPEG incompleto o oltre il limite: {url}")
        digest = hashlib.sha256(data).hexdigest()
        filename = f"{digest}.jpg"
        dest.mkdir(parents=True, exist_ok=True)
        target = dest / filename
        if target.exists():
            if target.read_bytes() != data:
                raise ValueError(f"Collisione o file alterato: {target}")
        else:
            with target.open("xb") as file:
                file.write(data)
        results.append({"url": url, "file": filename, "bytes": len(data), "sha256": digest,
                        "approval": approvals[url]})
    print(json_bytes(results).decode(), end="")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, default=HERE.parent)
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("inventory")
    sub.add_parser("probe")
    download = sub.add_parser("download")
    download.add_argument("approvals", type=Path)
    download.add_argument("destination", type=Path)
    args = parser.parse_args()
    if args.command == "inventory":
        print(json_bytes(inventory(args.repo)).decode(), end="")
        return
    saved = json.loads((HERE / "inventory.json").read_bytes())
    if args.command == "probe":
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            result = list(pool.map(probe, (item["url"] for item in saved["photos"])))
        print(json_bytes(result).decode(), end="")
        if any(item.get("http") != 200 or item.get("type") != "image/jpeg" for item in result):
            sys.exit(1)
    else:
        dest = args.destination.resolve()
        if dest.is_relative_to(args.repo.resolve()):
            parser.error("Usare una destinazione privata fuori dal repository")
        approved_downloads(saved, json.loads(args.approvals.read_bytes()), dest)


if __name__ == "__main__":
    main()
