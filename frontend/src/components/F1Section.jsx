import { Link } from "react-router-dom";
import { Quote } from "lucide-react";
import { Reveal } from "./Reveal";
import { useLanguage } from "../i18n/LanguageContext";

export function F1Section({ articles, standings }) {
  const { t, pick } = useLanguage();
  return (
    <section id="formula-1" data-testid="formula-1-section" className="px-6 sm:px-10 lg:px-14 py-16 lg:py-24 border-b border-white/10 bg-surface">
      <Reveal>
        <div className="border-l-2 border-red-500 pl-5">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold">{t("f1Eyebrow")}</p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-tight text-zinc-50">{t("f1Title")}</h2>
        </div>
      </Reveal>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        <div className="grid gap-5 sm:grid-cols-2">
          {articles.slice(0, 4).map((a, i) => (
            <Reveal key={a.slug} delay={i * 0.08}>
              <Link to={`/articolo/${a.slug}`} data-testid={`f1-card-${a.slug}`} className="group block border border-white/10 bg-carbon hover:border-red-500/40 transition-colors duration-300">
                <div className="relative h-48 overflow-hidden">
                  <img src={a.image_url} alt={pick(a.title)} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-carbon via-transparent to-transparent" />
                </div>
                <div className="p-5">
                  <h3 className="font-display text-xl font-bold uppercase tracking-tight leading-tight text-zinc-50 group-hover:text-red-400 transition-colors duration-300">{pick(a.title)}</h3>
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">{a.author} · {a.read_time}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="flex flex-col gap-5">
          <Reveal delay={0.1}>
            <div className="border border-white/10 bg-carbon" data-testid="f1-standings-widget">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <h3 className="font-display text-lg font-bold uppercase tracking-tight text-zinc-50">{t("standingsTitle")}</h3>
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-600">{t("standingsNote")}</span>
              </div>
              <ol>
                {standings.map((s) => (
                  <li key={s.pos} className="flex items-center justify-between px-5 py-3 border-b border-white/5 last:border-0 hover:bg-white/[0.03] transition-colors" data-testid={`standing-row-${s.pos}`}>
                    <span className="flex items-center gap-4">
                      <span className={`font-display text-lg font-extrabold w-6 ${s.pos === 1 ? "text-red-500" : "text-zinc-500"}`}>{s.pos}</span>
                      <span>
                        <span className="block font-display text-base font-bold uppercase tracking-tight text-zinc-100">{s.driver}</span>
                        <span className="block font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-500">{s.team}</span>
                      </span>
                    </span>
                    <span className="font-mono text-sm font-semibold text-telemetry">{s.points}<span className="ml-1 text-[9px] text-zinc-600">PT</span></span>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
          <Reveal delay={0.18}>
            <figure className="border border-red-500/30 bg-gradient-to-br from-red-500/10 to-transparent p-6" data-testid="pitwall-quote">
              <Quote size={20} className="text-red-500" />
              <blockquote className="mt-3 font-serif text-lg leading-relaxed text-zinc-200">{t("pitWallQuote")}</blockquote>
              <figcaption className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">{t("pitWallSource")}</figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
