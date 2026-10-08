import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { ArticleCard } from "../components/ArticleCard";
import { Breadcrumb } from "../components/Breadcrumb";
import { Reveal } from "../components/Reveal";
import { useLanguage } from "../i18n/LanguageContext";
import { categoryLabel } from "../config/site";
import { fetchArticles } from "../lib/api";
import { FALLBACK } from "../data/fallback";

export default function CategoryPage() {
  const { slug } = useParams();
  const { t, pick } = useLanguage();
  const [articles, setArticles] = useState(() => FALLBACK.articles.filter((a) => a.category === slug));
  const label = pick(categoryLabel(slug));
  const feedSlug = { f1: "f1", motogp: "motorsport", motorsport: "motorsport", automotive: "automotive" }[slug];

  useEffect(() => {
    fetchArticles({ category: slug })
      .then((list) => list?.length && setArticles(list))
      .catch(() => {});
  }, [slug]);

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
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500" data-testid="category-count">
            {articles.length} {pick({ it: articles.length === 1 ? "articolo" : "articoli", en: articles.length === 1 ? "story" : "stories" })}
          </p>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a, i) => (
            <Reveal key={a.slug} delay={i * 0.06} className={i === 0 ? "lg:col-span-2 lg:row-span-2" : ""}>
              <ArticleCard a={a} big={i === 0} />
            </Reveal>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
