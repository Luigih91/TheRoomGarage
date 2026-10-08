import { useState } from "react";
import { Clock } from "lucide-react";
import { Reveal } from "./Reveal";
import { useLanguage } from "../i18n/LanguageContext";
import { CATEGORIES, categoryLabel } from "../config/site";

function Card({ a, big, delay }) {
  const { pick } = useLanguage();
  return (
    <a
      href="#ultimi"
      data-testid={`article-card-${a.slug}`}
      className={`group relative flex h-full flex-col overflow-hidden border border-white/10 bg-surface ${big ? "" : ""}`}
    >
      <div className={`relative overflow-hidden ${big ? "h-64 lg:h-[420px]" : "h-44"}`}>
        <img
          src={a.image_url}
          alt={pick(a.title)}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115] via-transparent to-transparent" />
        <span className="absolute top-4 left-4 bg-red-500 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-white">
          {pick(categoryLabel(a.category))}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className={`font-display font-bold uppercase tracking-tight leading-tight text-zinc-50 group-hover:text-red-400 transition-colors duration-300 ${big ? "text-2xl sm:text-3xl" : "text-xl"}`}>
          {pick(a.title)}
        </h3>
        {big && <p className="mt-3 text-sm leading-relaxed text-zinc-400 line-clamp-3">{pick(a.excerpt)}</p>}
        <div className="mt-auto pt-4 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
          <span>{a.author}</span>
          <span className="h-1 w-1 rounded-full bg-zinc-700" />
          <span className="flex items-center gap-1"><Clock size={10} />{a.read_time}</span>
        </div>
      </div>
    </a>
  );
}

export function LatestGrid({ articles }) {
  const { t, pick } = useLanguage();
  const [filter, setFilter] = useState("all");
  const pool = articles.filter((a) => a.kind !== "video" && !a.featured);
  const filtered = filter === "all" ? pool : pool.filter((a) => a.category === filter);
  const shown = filtered.slice(0, 4);
  const pillCats = [{ slug: "all" }, ...CATEGORIES.filter((c) => c.slug !== "video")];

  return (
    <section id="ultimi" data-testid="latest-articles-grid" className="px-6 sm:px-10 lg:px-14 py-16 lg:py-24 border-b border-white/10">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold">{t("latestEyebrow")}</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-tight text-zinc-50">{t("latestTitle")}</h2>
          <div className="flex flex-wrap gap-2" data-testid="latest-filter-pills">
            {pillCats.map((c) => (
              <button
                key={c.slug}
                type="button"
                data-testid={`filter-${c.slug}`}
                onClick={() => setFilter(c.slug)}
                className={`border px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 ${
                  filter === c.slug
                    ? "border-red-500 bg-red-500 text-white"
                    : "border-white/15 text-zinc-400 hover:border-red-500/50 hover:text-zinc-100"
                }`}
              >
                {c.slug === "all" ? t("all") : pick(categoryLabel(c.slug))}
              </button>
            ))}
          </div>
        </div>
      </Reveal>
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((a, i) => (
          <Reveal key={a.slug} delay={i * 0.08} className={i === 0 ? "lg:col-span-2 lg:row-span-2" : ""}>
            <Card a={a} big={i === 0} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}