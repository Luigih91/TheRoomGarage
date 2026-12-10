import { Link } from "../lib/navigation";
import { Rss, Flag } from "lucide-react";
import { LogoMark } from "./Logo";
import { NAV_SECTIONS, SITE } from "../config/site";
import { useLanguage } from "../i18n/LanguageContext";

export function Footer() {
  const { t, pick } = useLanguage();
  return (
    <footer data-testid="editorial-footer" className="relative overflow-hidden px-6 sm:px-10 lg:px-14 pt-16 pb-10">
      <div className="pointer-events-none select-none absolute -bottom-8 left-0 right-0 text-center font-display text-[13vw] font-black uppercase leading-none tracking-tighter text-outline" aria-hidden="true">
        The Room Garage
      </div>
      <div className="relative grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <LogoMark size={44} />
            <div className="leading-none">
              <p className="font-display text-2xl font-extrabold uppercase tracking-tight text-zinc-50">{SITE.name}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.3em] text-red-500">{SITE.domain}</p>
            </div>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-zinc-400">{pick(SITE.tagline)}</p>
          <p className="mt-6 flex items-center gap-2 border border-white/10 bg-surface px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-telemetry w-fit" data-testid="footer-coming-soon">
            <Flag size={12} />
            {t("footerComing")}
          </p>
        </div>
        <nav aria-label="Footer sections">
          <h3 className="font-mono text-xs uppercase tracking-[0.3em] text-zinc-500">{t("footerSections")}</h3>
          <ul className="mt-5 space-y-3">
            {NAV_SECTIONS.map((s) => (
              <li key={s.slug}>
                <Link to={s.to} data-testid={`footer-nav-${s.slug}`} className="font-display text-lg font-bold uppercase tracking-tight text-zinc-300 hover:text-red-500 transition-colors duration-300">
                  {pick(s.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h3 className="font-mono text-xs uppercase tracking-[0.3em] text-zinc-500">{t("footerLegal")}</h3>
          <ul className="mt-5 space-y-3 text-sm text-zinc-400">
            <li><Link to="/redazione" data-testid="footer-newsroom-link" className="hover:text-red-400 transition-colors">{t("newsroom")}</Link></li>
            <li><Link to="/chi-siamo" data-testid="footer-about-link" className="hover:text-red-400 transition-colors">{t("aboutTitle")}</Link></li>
            <li><Link to="/note-legali" data-testid="footer-legal-link" className="hover:text-red-400 transition-colors">{t("footerLegalNotes")}</Link></li>
            <li><Link to="/privacy" data-testid="footer-privacy-link" className="hover:text-red-400 transition-colors">{t("footerPrivacy")}</Link></li>
            <li>
              <a href="/api/rss.xml" target="_blank" rel="noopener noreferrer" data-testid="footer-rss-link" className="inline-flex items-center gap-2 hover:text-red-400 transition-colors">
                <Rss size={13} /> RSS
              </a>
            </li>
            <li className="font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-600" data-testid="footer-section-feeds">
              Feed: <a href="/api/rss/f1.xml" target="_blank" rel="noopener noreferrer" data-testid="footer-rss-f1" className="hover:text-red-400 transition-colors">F1</a>
              {" · "}<a href="/api/rss/motorsport.xml" target="_blank" rel="noopener noreferrer" data-testid="footer-rss-motorsport" className="hover:text-red-400 transition-colors">Motorsport</a>
              {" · "}<a href="/api/rss/automotive.xml" target="_blank" rel="noopener noreferrer" data-testid="footer-rss-automotive" className="hover:text-red-400 transition-colors">Automotive</a>
            </li>
          </ul>
        </div>
      </div>
      <p data-testid="footer-legal-note" className="relative mt-12 max-w-3xl font-mono text-[10px] leading-relaxed text-zinc-600">
        Questo sito non rappresenta una testata giornalistica in quanto viene aggiornato senza alcuna periodicità. Non può pertanto considerarsi un prodotto editoriale ai sensi della Legge n. 62 del 7.03.2001.
      </p>
      <p data-testid="footer-project-note" className="relative mt-3 max-w-3xl font-mono text-[10px] leading-relaxed text-zinc-600">
        The Room Garage è un progetto personale indipendente, a carattere amatoriale e divulgativo, attualmente privo di finalità commerciali. I contenuti sono realizzati per passione e per condividere informazioni e approfondimenti sul motorsport e sul mondo automotive.
      </p>
      <div className="relative mt-8 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-600">
        <span data-testid="footer-publisher-credit">{t("footerPublisher")}</span>
        <span>© 2026 {SITE.name} · {SITE.publisher}</span>
      </div>
    </footer>
  );
}
