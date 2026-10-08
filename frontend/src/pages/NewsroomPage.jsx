import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { Reveal } from "../components/Reveal";
import { useLanguage } from "../i18n/LanguageContext";
import { fetchAuthors, fetchArticles } from "../lib/api";
import { FALLBACK } from "../data/fallback";

function initials(name) {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

export default function NewsroomPage() {
  const { t, pick } = useLanguage();
  const [authors, setAuthors] = useState(FALLBACK.authors);
  const [counts, setCounts] = useState(() => {
    const map = {};
    FALLBACK.articles.forEach((a) => { map[a.author] = (map[a.author] || 0) + 1; });
    return map;
  });

  useEffect(() => {
    fetchAuthors().then((list) => list?.length && setAuthors(list)).catch(() => {});
    fetchArticles()
      .then((list) => {
        if (!list?.length) return;
        const map = {};
        list.forEach((a) => { map[a.author] = (map[a.author] || 0) + 1; });
        setCounts(map);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="newsroom-page">
      <Seo title={t("newsroom")} description={t("newsroomDesc")} path="/redazione" />
      <Masthead />
      <main className="px-6 sm:px-10 lg:px-14 py-14 lg:py-20">
        <Reveal>
          <Link to="/" data-testid="newsroom-back-link" className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500 hover:text-red-400 transition-colors">
            <ArrowLeft size={13} /> {t("backHome")}
          </Link>
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold">{t("newsroomEyebrow")}</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="newsroom-title">
            {t("newsroom")}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400">{t("newsroomDesc")}</p>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3" data-testid="newsroom-grid">
          {authors.map((a, i) => (
            <Reveal key={a.slug} delay={i * 0.06}>
              <Link
                to={`/autore/${a.slug}`}
                data-testid={`newsroom-author-${a.slug}`}
                className="group flex h-full flex-col border border-white/10 bg-surface p-7 hover:border-red-500/40 transition-colors duration-300"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-16 w-16 items-center justify-center border-2 border-red-500/60 bg-carbon font-display text-2xl font-extrabold text-red-500" aria-hidden="true">
                    {initials(a.name)}
                  </span>
                  <ArrowUpRight size={18} className="text-zinc-600 transition-all duration-300 group-hover:text-red-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <h2 className="mt-6 font-display text-2xl font-bold uppercase tracking-tight text-zinc-50 group-hover:text-red-400 transition-colors duration-300">{a.name}</h2>
                <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.25em] text-telemetry">{pick(a.role)}</p>
                <p className="mt-4 text-sm leading-relaxed text-zinc-400 line-clamp-3">{pick(a.bio)}</p>
                <p className="mt-auto pt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500" data-testid={`newsroom-count-${a.slug}`}>
                  {counts[a.name] ?? 0} {pick({ it: counts[a.name] === 1 ? "articolo" : "articoli", en: counts[a.name] === 1 ? "story" : "stories" })}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
