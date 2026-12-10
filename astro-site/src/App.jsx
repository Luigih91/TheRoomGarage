import { useEffect } from "react";
import { StaticRouter, Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { Toaster } from "@/components/ui/sonner";
import { LanguageProvider } from "@/i18n/LanguageContext";
import HomePage from "@/views/HomePage";
import ArticlePage from "@/views/ArticlePage";
import CategoryPage from "@/views/CategoryPage";
import AuthorPage from "@/views/AuthorPage";
import NewsroomPage from "@/views/NewsroomPage";
import AboutPage from "@/views/AboutPage";
import PodcastPage from "@/views/PodcastPage";
import GrandPrixPage from "@/views/GrandPrixPage";
import Season2026Page from "@/views/Season2026Page";
import LegalNotesPage from "@/views/LegalNotesPage";
import PrivacyPage from "@/views/PrivacyPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.__lenis?.scrollTo(0, { immediate: true });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function App({ path }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    window.__lenis = lenis;
    let rafId;
    const loop = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      window.__lenis = null;
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
    <LanguageProvider>
      <StaticRouter location={path}>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/articolo/:slug" element={<ArticlePage />} />
          <Route path="/categoria/:slug" element={<CategoryPage />} />
          <Route path="/autore/:slug" element={<AuthorPage />} />
          <Route path="/redazione" element={<NewsroomPage />} />
          <Route path="/chi-siamo" element={<AboutPage />} />
          <Route path="/podcast" element={<PodcastPage />} />
          <Route path="/gran-premio/:round" element={<GrandPrixPage />} />
          <Route path="/stagione-2026" element={<Season2026Page />} />
          <Route path="/note-legali" element={<LegalNotesPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<main className="p-12"><h1>Pagina non trovata</h1><a href="/">The Room Garage</a></main>} />
        </Routes>
      </StaticRouter>
      <Toaster theme="dark" position="bottom-right" richColors />
    </LanguageProvider>
    </MotionConfig>
  );
}

export default App;
