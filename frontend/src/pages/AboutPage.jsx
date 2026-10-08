import { Link } from "react-router-dom";
import { ArrowUpRight, Users, Mic } from "lucide-react";
import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { Breadcrumb } from "../components/Breadcrumb";
import { Reveal } from "../components/Reveal";
import { useLanguage } from "../i18n/LanguageContext";
import { ECOSYSTEM } from "../config/site";

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="about-page">
      <Seo title={t("aboutTitle")} description={t("aboutP1")} path="/chi-siamo" />
      <Masthead />
      <main className="px-6 sm:px-10 lg:px-14 py-14 lg:py-20 max-w-5xl">
        <Reveal>
          <Breadcrumb items={[{ label: t("breadcrumbHome"), to: "/" }, { label: t("aboutTitle") }]} />
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold" data-testid="about-ecosystem">
            {ECOSYSTEM.publisher} · {ECOSYSTEM.macroArea} · {ECOSYSTEM.brand}
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="about-title">
            {t("aboutTitle")}
          </h1>
          <div className="mt-8 space-y-6 max-w-3xl text-lg leading-relaxed text-zinc-300" data-testid="about-body">
            <p>{t("aboutP1")}</p>
            <p>{t("aboutP2")}</p>
            <p className="text-zinc-400 text-base">{t("aboutP3")}</p>
          </div>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 max-w-3xl">
          <Reveal delay={0.1}>
            <Link to="/redazione" data-testid="about-redazione-link" className="group flex h-full items-center justify-between border border-white/10 bg-surface p-6 hover:border-red-500/40 transition-colors duration-300">
              <span className="flex items-center gap-3">
                <Users size={18} className="text-red-500" />
                <span className="font-display text-xl font-bold uppercase tracking-tight text-zinc-50 group-hover:text-red-400 transition-colors">{t("aboutCtaRedazione")}</span>
              </span>
              <ArrowUpRight size={16} className="text-zinc-600 group-hover:text-red-500 transition-colors" />
            </Link>
          </Reveal>
          <Reveal delay={0.16}>
            <Link to="/podcast" data-testid="about-podcast-link" className="group flex h-full items-center justify-between border border-white/10 bg-surface p-6 hover:border-red-500/40 transition-colors duration-300">
              <span className="flex items-center gap-3">
                <Mic size={18} className="text-red-500" />
                <span className="font-display text-xl font-bold uppercase tracking-tight text-zinc-50 group-hover:text-red-400 transition-colors">{t("aboutCtaPodcast")}</span>
              </span>
              <ArrowUpRight size={16} className="text-zinc-600 group-hover:text-red-500 transition-colors" />
            </Link>
          </Reveal>
        </div>
      </main>
      <Footer />
    </div>
  );
}
