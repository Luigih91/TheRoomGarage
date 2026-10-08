import { useEffect, useState } from "react";
import { Masthead } from "../components/Masthead";
import { Ticker } from "../components/Ticker";
import { Hero } from "../components/Hero";
import { RaceCalendar } from "../components/RaceCalendar";
import { LatestGrid } from "../components/LatestGrid";
import { F1Section } from "../components/F1Section";
import { MotorsportSection } from "../components/MotorsportSection";
import { AutomotiveSection } from "../components/AutomotiveSection";
import { VideoStrip } from "../components/VideoStrip";
import { Newsletter } from "../components/Newsletter";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { fetchArticles, fetchStandings, fetchTicker, fetchCalendar } from "../lib/api";
import { FALLBACK } from "../data/fallback";

export default function HomePage() {
  const [articles, setArticles] = useState(FALLBACK.articles);
  const [standings, setStandings] = useState(FALLBACK.standings);
  const [ticker, setTicker] = useState(FALLBACK.ticker);
  const [calendar, setCalendar] = useState(FALLBACK.calendar);

  useEffect(() => {
    fetchArticles().then((d) => d?.length && setArticles(d)).catch(() => {});
    fetchStandings().then((d) => d?.length && setStandings(d)).catch(() => {});
    fetchTicker().then((d) => d?.length && setTicker(d)).catch(() => {});
    fetchCalendar().then((d) => d?.length && setCalendar(d)).catch(() => {});
  }, []);

  const featured = articles.find((a) => a.featured) ?? articles[0];
  const f1 = articles.filter((a) => a.category === "f1" && a.kind !== "video");
  const moto = articles.filter((a) => ["motogp", "motorsport"].includes(a.category));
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
        <RaceCalendar events={calendar} />
        <LatestGrid articles={articles} />
        <F1Section articles={f1} standings={standings} />
        <MotorsportSection articles={moto} />
        <AutomotiveSection articles={auto} />
        <VideoStrip videos={videos} />
        <Newsletter />
      </main>
      <Footer />
    </div>
  );
}
