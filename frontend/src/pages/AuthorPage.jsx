import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, PenLine } from "lucide-react";
import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { ArticleCard } from "../components/ArticleCard";
import { Reveal } from "../components/Reveal";
import { useLanguage } from "../i18n/LanguageContext";
import { fetchAuthor } from "../lib/api";
import { FALLBACK } from "../data/fallback";

function initials(name) {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

export default function AuthorPage() {
  const { slug } = useParams();
  const { t, pick } = useLanguage();
  const [author, setAuthor] = useState(undefined);
  const [articles, setArticles] = useState([]);

  useEffect(() => {
    setAuthor(undefined);
    setArticles([]);
    fetchAuthor(slug)
      .then((d) => {
        setAuthor(d.author);
        setArticles(d.articles);
      })
      .catch(() => {
        const fb = FALLBACK.authors.find((a) => a.slug === slug);
        setAuthor(fb ?? null);
        if (fb) setArticles(FALLBACK.articles.filter((a) => a.author === fb.name));
      });
  }, [slug]);

  if (author === null) {
    return (
      <div className="min-h-screen bg-carbon text-zinc-100">
        <Masthead />
        <main className="px-6 py-32 text-center" data-testid="author-not-found">
          <h1 className="font-display text-4xl font-extrabold uppercase text-zinc-50">{t("authorNotFound")}</h1>
          <Link to="/" data-testid="author-back-home" className="mt-8 inline-flex items-center gap-2 border border-red-500/60 px-6 py-3 font-display text-sm font-bold uppercase tracking-[0.2em] text-zinc-50 hover:bg-red-500 transition-colors">
            <ArrowLeft size={15} /> {t("backHome")}
          </Link>
        </main>
        <Footer />
      </div>
    );
  }
  if (!author) {
    return <div className="min-h-screen bg-carbon" data-testid="author-loading" />;
  }

  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="author-page">
      <Seo title={author.name} description={pick(author.bio)} path={`/autore/${author.slug}`} />
      <Masthead />
      <main className="px-6 sm:px-10 lg:px-14 py-14 lg:py-20">
        <Reveal>
          <Link to="/" data-testid="author-back-link" className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500 hover:text-red-400 transition-colors">
            <ArrowLeft size={13} /> {t("backHome")}
          </Link>
          <div className="mt-10 flex flex-col sm:flex-row sm:items-center gap-8 border border-white/10 bg-surface p-8 lg:p-12">
            <div
              className="flex h-24 w-24 lg:h-32 lg:w-32 shrink-0 items-center justify-center border-2 border-red-500/60 bg-carbon font-display text-3xl lg:text-5xl font-extrabold text-red-500"
              data-testid="author-avatar"
              aria-hidden="true"
            >
              {initials(author.name)}
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold">{t("authorEyebrow")}</p>
              <h1 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="author-name">
                {author.name}
              </h1>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.25em] text-telemetry" data-testid="author-role">
                {pick(author.role)}
              </p>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400" data-testid="author-bio">
                {pick(author.bio)}
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="mt-14 flex items-center gap-3">
            <PenLine size={16} className="text-red-500" />
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-zinc-50">{t("authorStories")}</h2>
            <span className="font-mono text-xs text-zinc-500 tracking-[0.2em]" data-testid="author-article-count">({articles.length})</span>
          </div>
        </Reveal>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3" data-testid="author-articles-grid">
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
