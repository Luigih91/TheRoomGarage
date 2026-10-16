import { useEffect, useState } from "react";
import { Masthead } from "../components/Masthead";
import { Ticker } from "../components/Ticker";
import { Hero } from "../components/Hero";
import { RaceCalendar } from "../components/RaceCalendar";
import { F1Section } from "../components/F1Section";
import { LatestGrid } from "../components/LatestGrid";
import { MotorsportSection } from "../components/MotorsportSection";
import { AutomotiveSection } from "../components/AutomotiveSection";
import { VideoStrip } from "../components/VideoStrip";
import { Newsletter } from "../components/Newsletter";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { fetchArticles, fetchTicker, fetchChampionships, fetchChampionship } from "../lib/api";
import { FALLBACK } from "../data/fallback";

export default function HomePage() {
  const [articles, setArticles] = useState(FALLBACK.articles);
  const [ticker, setTicker] = useState(FALLBACK.ticker);
  const [championships, setChampionships] = useState([]);
  const [f1Champ, setF1Champ] = useState(null);

  useEffect(() => {
    fetchArticles().then((d) => d?.length && setArticles(d)).catch(() => {});
    fetchTicker().then((d) => d?.length && setTicker(d)).catch(() => {});
    fetchChampionships().then(setChampionships).catch(() => {});
    fetchChampionship("f1").then(setF1Champ).catch(() => {});
  }, []);

  const featured = articles.find((a) => a.featured) ?? articles[0];
  const f1 = articles.filter((a) => a.category === "f1" && a.kind !== "video");
  const auto = articles.filter((a) => a.category === "automotive");
  const videos = articles.filter((a) => a.kind === "video");

  return (
    <div id="top" className="min-h-screen bg-carbon text-zinc-100" data-testid="homepage">
      <Seo />
      <div className="trg-grain" aria-hidden="true" />
      <Masthead />
      <Ticker items={ticker} />
      <main>
        {featured && <Hero article={featured} />}
        <RaceCalendar />
        <F1Section articles={f1} champ={f1Champ} />
        <LatestGrid articles={articles} />
        <MotorsportSection championships={championships} />
        <AutomotiveSection articles={auto} />
        <VideoStrip videos={videos} />
        <Newsletter />
      </main>
      <Footer />
    </div>
  );
}
