import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { LanguageProvider, useLanguage } from "./i18n/LanguageContext";

function SkipLink() {
  const { lang } = useLanguage();
  return <a className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-carbon focus:px-4 focus:py-3" href="#content">
    {lang === "it" ? "Vai al contenuto" : "Skip to content"}
  </a>;
}

export function PageShell({ children }) {
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    let cancelled = false;
    let lenis;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.15, smoothWheel: true, autoRaf: true });
      window.__lenis = lenis;
    });
    return () => {
      cancelled = true;
      if (lenis) {
        lenis.destroy();
        delete window.__lenis;
      }
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider><SkipLink />{children}</LanguageProvider>
    </MotionConfig>
  );
}
