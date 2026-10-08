import { useEffect, useState } from "react";
import { Mic, Radio, Rss } from "lucide-react";
import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { Breadcrumb } from "../components/Breadcrumb";
import { Reveal } from "../components/Reveal";
import { useLanguage } from "../i18n/LanguageContext";
import { fetchPodcastEpisodes } from "../lib/api";

export default function PodcastPage() {
  const { t, pick } = useLanguage();
  const [episodes, setEpisodes] = useState([]);

  useEffect(() => {
    fetchPodcastEpisodes().then(setEpisodes).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="podcast-page">
      <Seo
        title={t("podcastTitle")}
        description={t("podcastDesc")}
        path="/podcast"
        rss={{ href: "/api/podcast/feed.xml", title: "The Room Garage Podcast" }}
      />
      <Masthead />
      <main className="px-6 sm:px-10 lg:px-14 py-14 lg:py-20 max-w-5xl">
        <Reveal>
          <Breadcrumb items={[{ label: t("breadcrumbHome"), to: "/" }, { label: "Podcast" }]} />
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold">{t("podcastEyebrow")}</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="podcast-title">
            {t("podcastTitle")}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-300" data-testid="podcast-description">{t("podcastDesc")}</p>
          <a
            href="/api/podcast/feed.xml"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="podcast-feed-link"
            className="mt-5 inline-flex items-center gap-2 border border-white/15 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400 hover:border-red-500/50 hover:text-red-400 transition-colors"
          >
            <Rss size={13} /> {t("podcastFeedLabel")}
          </a>
        </Reveal>

        {episodes.length === 0 ? (
          <Reveal delay={0.12}>
            <div className="mt-12 flex flex-col items-start gap-4 border border-dashed border-white/15 bg-surface p-10" data-testid="podcast-empty-state">
              <span className="flex h-14 w-14 items-center justify-center border border-red-500/50 bg-carbon text-red-500">
                <Mic size={22} />
              </span>
              <p className="font-display text-2xl font-bold uppercase tracking-tight text-zinc-50">{t("podcastSoon")}</p>
              <p className="max-w-xl text-sm leading-relaxed text-zinc-400">{t("podcastEmpty")}</p>
              <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-telemetry">
                <Radio size={12} />
                The Room Garage · CLDIVULGO SPORT
              </p>
            </div>
          </Reveal>
        ) : (
          <ol className="mt-12 divide-y divide-white/5 border-y border-white/10" data-testid="podcast-episode-list">
            {episodes.map((ep, i) => (
              <li key={ep.slug ?? i} className="py-5" data-testid={`podcast-episode-${ep.slug ?? i}`}>
                <span className="font-display text-xl font-bold uppercase tracking-tight text-zinc-50">{pick(ep.title)}</span>
                {ep.duration && <span className="ml-3 font-mono text-[11px] text-zinc-500">{ep.duration}</span>}
              </li>
            ))}
          </ol>
        )}
      </main>
      <Footer />
    </div>
  );
}
