import { articles, episodes, sectionFeeds } from "./content";
import { SITE } from "../config/site";

const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
export const xml = text => String(text).replace(/[&<>"']/g, symbol => entities[symbol]);

function channel(title, path, items, extra = "") {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"><channel>
<title>${xml(title)}</title><link>${xml(SITE.url + path)}</link>
<description>${xml(title)} · Anteprima editoriale DEMO</description><language>it</language>
${extra}${items.join("\n")}</channel></rss>`;
}

export const rssResponse = data => new Response(data, {
  headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
});

export function editorialFeed(section) {
  const title = section ? `${SITE.name} · ${section}` : SITE.name;
  const records = articles.filter(article =>
    article.editorial_status === "published" && (!section || sectionFeeds[section].includes(article.category)));
  return channel(title, "/", records.slice(0, 20).map(article => {
    const link = xml(`${SITE.url}/articolo/${article.slug}`);
    return `<item><title>${xml(article.title.it)}</title><link>${link}</link>
<guid isPermaLink="true">${link}</guid><description>${xml(article.excerpt.it)}</description>
<category>${xml(article.category)}</category><pubDate>${new Date(article.published_at).toUTCString()}</pubDate></item>`;
  }));
}

export function podcastFeed() {
  return channel(`${SITE.name} Podcast`, "/podcast", episodes.map(episode => `
<item><title>${xml(episode.title.it)}</title><link>${SITE.url}/podcast</link>
<guid isPermaLink="false">trg-podcast-${xml(episode.slug)}</guid>
<description>${xml(episode.description.it)}</description><pubDate>${new Date(episode.published_at).toUTCString()}</pubDate>
<enclosure url="${xml(new URL(episode.audio_url, SITE.url))}" length="${xml(episode.audio_length)}" type="audio/mpeg"/>
<itunes:duration>${xml(episode.duration)}</itunes:duration></item>`),
  "<itunes:category text=\"Sports\"/><itunes:explicit>false</itunes:explicit>");
}
