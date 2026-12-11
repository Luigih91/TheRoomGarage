import { useState } from "react";
import { Link } from "../lib/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Search, Radio } from "lucide-react";
import { Logo } from "./Logo";
import { NAV_SECTIONS, SITE } from "../config/site";
import { useLanguage } from "../i18n/LanguageContext";
import { sport } from "../lib/sport";

const MotionLink = motion(Link);

export function Masthead({ activeSection }) {
  const { lang, setLang, t, pick } = useLanguage();
  const [open, setOpen] = useState(false);
  const nextGp = sport.championship("f1").next_event;

  const today = new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${sport.updated}T12:00:00Z`));

  return (
    <>
    <header data-testid="editorial-masthead" className="sticky top-0 z-50 border-b border-white/10 bg-[#08090B]/90 backdrop-blur-xl">
      <div className="hidden md:flex items-center justify-between px-6 lg:px-10 py-1.5 border-b border-white/5 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
        <span data-testid="masthead-date">{today}</span>
        <div className="flex items-center gap-6">
          {nextGp && (
            <span className="flex items-center gap-2 text-zinc-400" data-testid="masthead-race-pill">
              <Radio size={11} className="text-red-400" />
              {t("nextGpLabel")}: {pick(nextGp.name)}
            </span>
          )}
          <span data-testid="masthead-edition">{t("edition")}</span>
          <span className="text-zinc-400">{SITE.publisher}</span>
        </div>
      </div>

      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-10 py-3">
        <Logo />
        <nav className="hidden xl:flex items-center gap-5" aria-label={t("primaryNav")}>
          {NAV_SECTIONS.map((s) => (
            <Link
              key={s.slug}
              to={s.to}
              data-testid={`nav-${s.slug}`}
              aria-current={s.slug === activeSection ? "true" : undefined}
              className={`font-display text-xs font-bold uppercase tracking-[0.14em] transition-colors duration-300 ${
                s.slug === activeSection ? "text-red-400 hover:text-red-400" : "text-zinc-300 hover:text-red-400"
              }`}
            >
              {pick(s.label)}
            </Link>
          ))}
          <Link
            to="/chi-siamo"
            data-testid="nav-chi-siamo"
            className="font-display text-xs font-bold uppercase tracking-[0.14em] text-zinc-400 hover:text-red-400 transition-colors duration-300"
          >
            {t("aboutTitle")}
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <button
            type="button"
            data-testid="search-trigger-button"
            title={t("searchSoon")}
            className="hidden sm:flex h-9 w-9 items-center justify-center border border-white/10 text-zinc-400 hover:text-red-400 hover:border-red-500/40 transition-colors duration-300"
          >
            <Search size={15} />
          </button>
          <div className="flex border border-white/10 font-mono text-[11px]" data-testid="language-toggle">
            {["it", "en"].map((l) => (
              <button
                key={l}
                type="button"
                data-testid={`lang-${l}-button`}
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className={`px-3 py-2 uppercase tracking-widest transition-colors duration-300 ${
                  lang === l ? "bg-red-700 text-white" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <button
            type="button"
            data-testid="mobile-menu-button"
            aria-label={t("menu")}
            aria-expanded={open}
            aria-controls={open ? "mobile-navigation" : undefined}
            onClick={() => setOpen(true)}
            className="xl:hidden flex h-9 w-9 items-center justify-center border border-white/10 text-zinc-300"
          >
            <Menu size={16} />
          </button>
        </div>
      </div>

    </header>

    <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex flex-col bg-[#08090B]"
            data-testid="mobile-menu"
            id="mobile-navigation"
          >
            <div className="flex shrink-0 items-center justify-between px-4 py-3 border-b border-white/10">
              <Logo className="w-[136px]" />
              <button
                type="button"
                data-testid="mobile-menu-close"
                aria-label={t("close")}
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center border border-white/10 text-zinc-300"
              >
                <X size={16} />
              </button>
            </div>
            <nav className="flex min-h-0 flex-col gap-2 overflow-y-auto px-6 pb-6 pt-8" aria-label={t("mobileNav")}>
              {NAV_SECTIONS.map((s, i) => (
                <MotionLink
                  key={s.slug}
                  to={s.to}
                  data-testid={`mobile-nav-${s.slug}`}
                  aria-current={s.slug === activeSection ? "true" : undefined}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 + i * 0.05 }}
                  className={`font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight py-2 border-b border-white/5 ${
                    s.slug === activeSection ? "text-red-400" : "text-zinc-100 hover:text-red-400"
                  }`}
                >
                  {pick(s.label)}
                </MotionLink>
              ))}
              <MotionLink
                to="/chi-siamo"
                data-testid="mobile-nav-chi-siamo"
                onClick={() => setOpen(false)}
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.06 + NAV_SECTIONS.length * 0.05 }}
                className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight py-2 border-b border-white/5 text-zinc-400 hover:text-red-400"
              >
                {t("aboutTitle")}
              </MotionLink>
              <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-400">
                {pick(SITE.tagline)}
              </p>
            </nav>
          </motion.div>
        )}
    </AnimatePresence>
    </>
  );
}
