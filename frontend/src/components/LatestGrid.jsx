import { useState } from "react";
import { Reveal } from "./Reveal";
import { ArticleCard } from "./ArticleCard";
import { useLanguage } from "../i18n/LanguageContext";
import { CATEGORIES } from "../config/site";

export function LatestGrid({ articles }) {
  const { t } = useLanguage();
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
                <PillLabel slug={c.slug} />
              </button>
            ))}
          </div>
        </div>
      </Reveal>
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((a, i) => (
          <Reveal key={a.slug} delay={i * 0.08} className={i === 0 ? "lg:col-span-2 lg:row-span-2" : ""}>
            <ArticleCard a={a} big={i === 0} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function PillLabel({ slug }) {
  const { t, pick } = useLanguage();
  if (slug === "all") return <>{t("all")}</>;
  const cat = CATEGORIES.find((c) => c.slug === slug);
  return <>{pick(cat?.label)}</>;
}
