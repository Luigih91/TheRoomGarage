import { useEffect } from "react";
import { SITE } from "../config/site";

const DEFAULT_DESC =
  "The Room Garage: magazine editoriale premium su Formula 1, MotoGP, motorsport e cultura automotive. Analisi tecniche, dossier e racconti dal paddock.";

export function Seo({ title, description, path = "/", image, type = "website", rss }) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} — ${SITE.name}`
      : `${SITE.name} — Formula 1, Motorsport e Cultura Automotive`;
    const desc = (description || DEFAULT_DESC).slice(0, 160);
    const url = `${SITE.url}${path}`;
    const set = (sel, attr, val) => {
      const el = document.head.querySelector(sel);
      if (el) el.setAttribute(attr, val);
    };
    document.title = fullTitle;
    set('meta[name="description"]', "content", desc);
    set('link[rel="canonical"]', "href", url);
    set('meta[property="og:title"]', "content", fullTitle);
    set('meta[property="og:description"]', "content", desc);
    set('meta[property="og:url"]', "content", url);
    set('meta[property="og:type"]', "content", type);
    if (type === "article" && image) set('meta[property="og:image"]', "content", image);
    set('meta[name="twitter:title"]', "content", fullTitle);
    set('meta[name="twitter:description"]', "content", desc);
    if (type === "article" && image) set('meta[name="twitter:image"]', "content", image);

    let feedEl = document.head.querySelector("link[data-section-feed]");
    if (rss) {
      if (!feedEl) {
        feedEl = document.createElement("link");
        feedEl.rel = "alternate";
        feedEl.type = "application/rss+xml";
        feedEl.setAttribute("data-section-feed", "");
        document.head.appendChild(feedEl);
      }
      feedEl.setAttribute("href", rss.href);
      feedEl.setAttribute("title", rss.title);
    } else if (feedEl) {
      feedEl.remove();
    }
  }, [title, description, path, image, type, rss]);
  return null;
}
