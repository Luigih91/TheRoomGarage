import { articles, authors, categories } from "./content";
import { sport } from "./sport";
import { eventDetails } from "./sport-details";

export const routes = [
  { path: "/", title: "Formula 1, Motorsport e Cultura Automotive" },
  { path: "/redazione", title: "Redazione" },
  { path: "/chi-siamo", title: "Chi siamo" },
  { path: "/podcast", title: "Podcast", feed: "/api/podcast/feed.xml" },
  ...sport.years.map(year => ({ path: `/stagione-${year}`, title: `Stagione ${year}`, year })) ,
  { path: "/note-legali", title: "Note legali" },
  { path: "/privacy", title: "Privacy" },
  ...categories.map(({ slug, label }) => ({ path: `/categoria/${slug}`, title: label.it })),
  ...authors.map(({ slug, name, bio }) => ({ path: `/autore/${slug}`, title: name, description: bio.it })),
  ...articles.map(article => ({
    path: `/articolo/${article.slug}`, title: article.seo?.title_it || article.title.it,
    description: article.seo?.description_it || article.excerpt.it,
    image: article.image_url, imageAlt: article.image_alt.it, type: "article",
    published: article.published_at, editorialStatus: article.editorial_status,
  })),
  ...sport.years.flatMap(year => sport.championships.flatMap(({ slug }) =>
    sport.championship(slug, year).events.map(event => ({
      path: event.href,
      title: event.name.it,
      description: [event.circuit, event.start].filter(Boolean).join(" · "),
      race: eventDetails(year, slug, event.round),
    }))
  )),
];
