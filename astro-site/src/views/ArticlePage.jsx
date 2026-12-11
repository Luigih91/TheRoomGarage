import { useEffect, useState } from "react";
import { Link } from "../lib/navigation";
import { ArrowLeft, CalendarDays, Clock, User, Play } from "lucide-react";
import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { ArticleCard } from "../components/ArticleCard";
import { Reveal } from "../components/Reveal";
import { ShareButtons } from "../components/ShareButtons";
import { Breadcrumb } from "../components/Breadcrumb";
import { useLanguage } from "../i18n/LanguageContext";
import { categoryLabel } from "../config/site";
import { articleBySlug, articlesInCategory } from "../lib/content";

function fmtLap(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function ArticlePage({ slug }) {
  const { t, pick, lang } = useLanguage();
  const article = articleBySlug(slug);
  const related = article ? articlesInCategory(article.category).filter(item => item.slug !== slug).slice(0, 3) : [];

  const [pct, setPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const id = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("scroll", onScroll);
    };
  }, [slug]);


  if (!article) {
    return (
      <div className="min-h-screen bg-carbon text-zinc-100">
        <Masthead />
        <main id="content" className="px-6 py-32 text-center" data-testid="article-not-found">
          <h1 className="font-display text-4xl font-extrabold uppercase text-zinc-50">{t("notFound")}</h1>
          <p className="mt-4 text-zinc-400">{t("notFoundDesc")}</p>
          <Link to="/" data-testid="article-back-home" className="mt-8 inline-flex items-center gap-2 border border-red-500/60 px-6 py-3 font-display text-sm font-bold uppercase tracking-[0.2em] text-zinc-50 hover:bg-red-500 transition-colors">
            <ArrowLeft size={15} /> {t("backHome")}
          </Link>
          {article.sources?.length > 0 && (
          <aside className="mx-auto max-w-4xl px-6 pb-12" aria-label={lang === "it" ? "Fonti" : "Sources"}>
            <h2 className="mb-3 font-display text-xl font-bold">{lang === "it" ? "Fonti" : "Sources"}</h2>
            <ul className="space-y-2 text-sm text-zinc-300">
              {article.sources.map(source => (
                <li key={source.url}><a href={source.url} className="underline">{pick(source.label)}</a></li>
              ))}
            </ul>
          </aside>
        )}
      </main>
        <Footer />
      </div>
    );
  }

  const totalSeconds = (parseInt(article.read_time, 10) || 5) * 60;
  const bodyParagraphs = article.body ? pick(article.body) : [pick(article.excerpt)];
  const dateStr = new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(article.published_at));

  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="article-page">
      <Seo
        title={article.seo?.[`title_${lang}`] || pick(article.title)}
        description={article.seo?.[`description_${lang}`] || pick(article.excerpt)}
        path={`/articolo/${article.slug}`}
        image={article.image_url}
        type="article"
      />
      <div
        data-testid="reading-progress-bar"
        className="fixed top-0 left-0 right-0 h-[3px] bg-red-500 origin-left z-[80] transition-transform duration-150 ease-linear"
        style={{ transform: `scaleX(${pct})` }}
      />
      <div
        data-testid="read-meter"
        className="fixed bottom-5 right-5 z-[80] border border-white/15 bg-black/70 backdrop-blur-md px-4 py-2 font-mono text-[11px] tracking-[0.15em] text-zinc-300 tabular-nums"
      >
        <span className="text-red-400">{t("lapLabel")}</span> {fmtLap(pct * totalSeconds)} / {fmtLap(totalSeconds)}
        <span className="ml-3 text-zinc-400">{Math.round(pct * 100)}%</span>
      </div>

      <Masthead activeSection={article.category} />
      <main id="content">
        <article className="mx-auto max-w-4xl px-6 pt-14 lg:pt-20">
          <Reveal>
            <Breadcrumb
              items={[
                { label: t("breadcrumbHome"), to: "/" },
                { label: pick(categoryLabel(article.category)), to: `/categoria/${article.category}` },
                { label: pick(article.title) },
              ]}
            />
            <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-red-400 font-semibold" data-testid="article-category">
              {pick(categoryLabel(article.category))}
            </p>
            <p className="mt-4 font-mono text-xs text-zinc-400" data-testid="editorial-status">
              {article.editorial_status === "demo"
                ? (lang === "it" ? "DEMO · In revisione editoriale" : "DEMO · Under editorial review")
                : (lang === "it" ? "Pubblicato in anteprima privata" : "Published in private preview")}
            </p>
            <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="article-title">
              {pick(article.title)}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-zinc-400" data-testid="article-standfirst">
              {pick(article.excerpt)}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-5 border-y border-white/10 py-4" data-testid="article-meta">
              <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                <Link
                  to="/redazione"
                  data-testid="author-link-redazione"
                  className="flex items-center gap-1.5 hover:text-red-400 transition-colors"
                >
                  <User size={12} className="text-red-400" />{article.author}
                </Link>
                <span className="flex items-center gap-1.5"><CalendarDays size={12} className="text-red-400" />{t("publishedOn")} {dateStr}</span>
                <span className="flex items-center gap-1.5"><Clock size={12} className="text-red-400" />{t("readMeter")} {article.read_time}</span>
              </div>
              <ShareButtons slug={article.slug} title={pick(article.title)} />
            </div>
          </Reveal>
        </article>

        <Reveal className="mx-auto max-w-6xl px-6 mt-10">
          <div className="relative overflow-hidden border border-white/10">
            <img src={article.image_url} alt={pick(article.image_alt)} className="w-full max-h-[62vh] object-cover" data-testid="article-hero-image" />
            <p className="bg-carbon px-4 py-2 font-mono text-xs text-zinc-400">{pick(article.image_credit)}</p>
            {article.kind === "video" && (
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/40 bg-black/50 backdrop-blur-md text-white">
                  <Play size={22} fill="currentColor" />
                </span>
              </span>
            )}
          </div>
        </Reveal>

        <div className="mx-auto max-w-4xl px-6 mt-12 pb-8" data-testid="article-body">
          {bodyParagraphs.map((p, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <p className={`text-lg leading-[1.85] text-zinc-300 ${i === 0 ? "first-letter:font-display first-letter:text-6xl first-letter:font-extrabold first-letter:text-red-400 first-letter:float-left first-letter:mr-3 first-letter:leading-[0.85]" : ""} ${i > 0 ? "mt-8" : ""}`}>
                {p}
              </p>
            </Reveal>
          ))}
          <Reveal>
            <div className="mt-12 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-6">
              <Link
                to="/redazione"
                data-testid="author-footer-link-redazione"
                className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400 hover:text-red-400 transition-colors"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                {article.author} · {pick(article.author_role)}
              </Link>
              <ShareButtons slug={article.slug} title={pick(article.title)} />
            </div>
          </Reveal>
        </div>

        {related.length > 0 && (
          <section className="mx-auto max-w-6xl px-6 py-16 border-t border-white/10" data-testid="related-articles">
            <Reveal>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-zinc-50">{t("relatedTitle")}</h2>
            </Reveal>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {related.map((a, i) => (
                <Reveal key={a.slug} delay={i * 0.08}>
                  <ArticleCard a={a} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
