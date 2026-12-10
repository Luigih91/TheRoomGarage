import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { Toaster } from "@/components/ui/sonner";
import { LanguageProvider } from "@/i18n/LanguageContext";
import HomePage from "@/pages/HomePage";
import ArticlePage from "@/pages/ArticlePage";
import CategoryPage from "@/pages/CategoryPage";
import AuthorPage from "@/pages/AuthorPage";
import NewsroomPage from "@/pages/NewsroomPage";
import AboutPage from "@/pages/AboutPage";
import PodcastPage from "@/pages/PodcastPage";
import GrandPrixPage from "@/pages/GrandPrixPage";
import Season2026Page from "@/pages/Season2026Page";
import LegalNotesPage from "@/pages/LegalNotesPage";
import PrivacyPage from "@/pages/PrivacyPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.__lenis?.scrollTo(0, { immediate: true });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function App() {
  useEffect(() => {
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
    <LanguageProvider>
      <BrowserRouter>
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
          <Route path="*" element={<HomePage />} />
        </Routes>
      </BrowserRouter>
      <Toaster theme="dark" position="bottom-right" richColors />
    </LanguageProvider>
  );
}

export default App;
