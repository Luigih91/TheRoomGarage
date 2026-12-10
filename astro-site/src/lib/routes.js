import { articles, authors, categories } from "./content";
import { sport } from "./sport";

export const routes = [
  { path: "/", title: "Formula 1, Motorsport e Cultura Automotive" },
  { path: "/redazione", title: "Redazione" },
  { path: "/chi-siamo", title: "Chi siamo" },
  { path: "/podcast", title: "Podcast", feed: "/api/podcast/feed.xml" },
  { path: "/stagione-2026", title: "Stagione 2026" },
  { path: "/note-legali", title: "Note legali" },
  { path: "/privacy", title: "Privacy" },
  ...categories.map(({ slug, label }) => ({ path: `/categoria/${slug}`, title: label.it })),
  ...authors.map(({ slug, name, bio }) => ({ path: `/autore/${slug}`, title: name, description: bio.it })),
  ...articles.map(article => ({
    path: `/articolo/${article.slug}`, title: article.seo?.title_it || article.title.it,
    description: article.seo?.description_it || article.excerpt.it,
    image: article.image_url, imageAlt: article.image_alt.it, type: "article",
    published: article.published_at,
  })),
  ...sport.championship("f1").events.map((event, index) => ({
    path: `/gran-premio/${index + 1}`, title: event.name.it,
    description: `Snapshot demo · ${event.circuit} · ${event.start}`,
  })),
];
