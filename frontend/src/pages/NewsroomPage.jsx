import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Building2 } from "lucide-react";
import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { Reveal } from "../components/Reveal";
import { LogoMark } from "../components/Logo";
import { useLanguage } from "../i18n/LanguageContext";
import { SITE } from "../config/site";
import { fetchAuthors, fetchArticles } from "../lib/api";
import { FALLBACK } from "../data/fallback";

export default function NewsroomPage() {
  const { t, pick } = useLanguage();
  const [authors, setAuthors] = useState(FALLBACK.authors);
  const [articleCount, setArticleCount] = useState(FALLBACK.articles.length);

  useEffect(() => {
    fetchAuthors().then((list) => list?.length && setAuthors(list)).catch(() => {});
    fetchArticles().then((list) => list?.length && setArticleCount(list.length)).catch(() => {});
  }, []);

  const institutional = authors[0];

  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="newsroom-page">
      <Seo title={t("newsroom")} description={t("newsroomDesc")} path="/redazione" />
      <Masthead />
      <main className="px-6 sm:px-10 lg:px-14 py-14 lg:py-20">
        <Reveal>
          <Link to="/" data-testid="newsroom-back-link" className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500 hover:text-red-400 transition-colors">
            <ArrowLeft size={13} /> {t("backHome")}
          </Link>
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold">
            {SITE.name} · {SITE.publisher}
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="newsroom-title">
            {t("newsroom")}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-300" data-testid="newsroom-description">
            {t("newsroomDesc")}
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-10 flex items-start gap-4 border border-white/10 bg-surface p-6 lg:p-8" data-testid="newsroom-team-note">
            <Building2 size={20} className="mt-0.5 shrink-0 text-telemetry" />
            <p className="text-sm sm:text-base leading-relaxed text-zinc-400">{t("newsroomTeamNote")}</p>
          </div>
        </Reveal>

        {institutional && (
          <Reveal delay={0.16}>
            <Link
              to={`/autore/${institutional.slug}`}
              data-testid={`newsroom-author-${institutional.slug}`}
              className="group mt-10 flex flex-col sm:flex-row sm:items-center gap-7 border border-white/10 bg-surface p-7 lg:p-10 hover:border-red-500/40 transition-colors duration-300"
            >
              <span className="shrink-0" data-testid="newsroom-avatar">
                <LogoMark size={72} />
              </span>
              <span className="flex-1">
                <span className="block font-display text-3xl font-extrabold uppercase tracking-tight text-zinc-50 group-hover:text-red-400 transition-colors duration-300">
                  {institutional.name}
                </span>
                <span className="mt-1.5 block font-mono text-[10px] uppercase tracking-[0.25em] text-telemetry">
                  {pick(institutional.role)}
                </span>
                <span className="mt-3 block max-w-2xl text-sm leading-relaxed text-zinc-400">
                  {pick(institutional.bio)}
                </span>
              </span>
              <span className="flex items-center gap-2 shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400 group-hover:text-red-400 transition-colors" data-testid="newsroom-archive-cta">
                {t("newsroomArchiveCta")} ({articleCount})
                <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          </Reveal>
        )}
      </main>
      <Footer />
    </div>
  );
}
