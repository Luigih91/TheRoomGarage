import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { ArticleCard } from "../components/ArticleCard";
import { Breadcrumb } from "../components/Breadcrumb";
import { ChampionshipPanel } from "../components/ChampionshipPanel";
import { Reveal } from "../components/Reveal";
import { useLanguage } from "../i18n/LanguageContext";
import { categoryLabel, SECTION_CHAMPIONSHIPS } from "../config/site";
import { fetchArticles, fetchChampionship } from "../lib/api";
import { FALLBACK } from "../data/fallback";

const FEED_MAP = {
  f1: "f1",
  motogp: "motorsport",
  wec: "motorsport",
  rally: "motorsport",
  "formule-minori": "motorsport",
  motobike: "motorsport",
  automotive: "automotive",
};

export default function CategoryPage() {
  const { slug } = useParams();
  const { t, pick } = useLanguage();
  const [articles, setArticles] = useState(() => FALLBACK.articles.filter((a) => a.category === slug));
  const [champs, setChamps] = useState([]);
  const label = pick(categoryLabel(slug));
  const feedSlug = FEED_MAP[slug];
  const champSlugs = SECTION_CHAMPIONSHIPS[slug] || [];

  useEffect(() => {
    setArticles(FALLBACK.articles.filter((a) => a.category === slug));
    fetchArticles({ category: slug })
      .then((list) => setArticles(list ?? []))
      .catch(() => {});
    setChamps([]);
    (SECTION_CHAMPIONSHIPS[slug] || []).forEach((s) =>
      fetchChampionship(s)
        .then((c) => setChamps((prev) => [...prev.filter((x) => x.slug !== c.slug), c]))
        .catch(() => {})
    );
  }, [slug]);

  const ordered = champSlugs.map((s) => champs.find((c) => c.slug === s)).filter(Boolean);

  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="category-page">
      <Seo
        title={label}
        path={`/categoria/${slug}`}
        rss={feedSlug ? { href: `/api/rss/${feedSlug}.xml`, title: `The Room Garage — ${label}` } : undefined}
      />
      <Masthead />
      <main className="px-6 sm:px-10 lg:px-14 py-14 lg:py-20">
        <Reveal>
          <Breadcrumb items={[{ label: t("breadcrumbHome"), to: "/" }, { label }]} />
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold">{t("catEyebrow")}</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="category-title">
            {label}
          </h1>
        </Reveal>

        {ordered.length > 0 && (
          <div className="mt-12 space-y-8" data-testid="category-championships">
            {ordered.map((c) => (
              <ChampionshipPanel key={c.slug} champ={c} />
            ))}
          </div>
        )}

        <div className="mt-14">
          <Reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500" data-testid="category-count">
              {articles.length} {pick({ it: articles.length === 1 ? "articolo" : "articoli", en: articles.length === 1 ? "story" : "stories" })}
            </p>
          </Reveal>
          {articles.length > 0 ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((a, i) => (
                <Reveal key={a.slug} delay={i * 0.06} className={i === 0 ? "lg:col-span-2 lg:row-span-2" : ""}>
                  <ArticleCard a={a} big={i === 0} />
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal>
              <div className="mt-6 border border-dashed border-white/15 bg-surface px-8 py-12 text-center" data-testid="category-editorial-empty">
                <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-telemetry">{t("editorialPrep")}</p>
              </div>
            </Reveal>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
