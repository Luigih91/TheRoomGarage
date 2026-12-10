import { Link } from "../lib/navigation";
import { Clock } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { categoryLabel } from "../config/site";

export function ArticleCard({ a, big = false }) {
  const { pick } = useLanguage();
  return (
    <Link
      to={`/articolo/${a.slug}`}
      data-testid={`article-card-${a.slug}`}
      className="group relative flex h-full flex-col overflow-hidden border border-white/10 bg-surface hover:border-red-500/40 transition-colors duration-300"
    >
      <div className={`relative overflow-hidden ${big ? "h-64 lg:h-[420px]" : "h-44"}`}>
        <img
          src={a.image_url}
          alt={pick(a.image_alt)}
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
    </Link>
  );
}
