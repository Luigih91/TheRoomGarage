import taxonomy from "../../content/categories.json";
import authors from "../../content/authors.json";
import ticker from "../../content/ticker.json";

const records = import.meta.glob("../../content/articles/*.json", { eager: true, import: "default" });
const podcasts = import.meta.glob("../../content/podcast/*.json", { eager: true, import: "default" });
export const articles = Object.values(records).filter(article => article.editorial_status !== "draft").sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));
export const episodes = Object.values(podcasts).filter(episode => episode.editorial_status !== "draft").sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));
export const categories = taxonomy.entries;
export { authors, ticker };

export const articleBySlug = slug => articles.find(article => article.slug === slug);
export const authorBySlug = slug => authors.find(author => author.slug === slug);
export const articlesInCategory = category => articles.filter(article => article.category === category);
export const articlesByAuthor = author => articles.filter(article => article.author === author?.name);

export const sectionFeeds = {
  f1: ["f1"],
  motorsport: ["wec", "rally", "formule-minori", "motogp", "motobike"],
  automotive: ["automotive"],
};
