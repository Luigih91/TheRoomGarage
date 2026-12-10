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
import { articles, ticker } from "../lib/content";
import { sport } from "../lib/sport";

export default function HomePage() {
  const { championships } = sport;
  const f1Champ = sport.championship("f1");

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
      <main id="content">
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
