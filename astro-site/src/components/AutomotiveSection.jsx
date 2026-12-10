import { Link } from "../lib/navigation";
import { Reveal } from "./Reveal";
import { useLanguage } from "../i18n/LanguageContext";

function SpecBar({ label, value, ratio, delay }) {
  return (
    <div>
      <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
        <span className="text-zinc-500">{label}</span>
        <span className="text-sm font-semibold text-zinc-100">{value}</span>
      </div>
      <div className="mt-1.5 h-[3px] bg-white/10">
        <Reveal as="div" delay={delay} className="h-full bg-red-500 origin-left" >
          <div style={{ width: `${ratio * 100}%` }} className="h-full" />
        </Reveal>
      </div>
    </div>
  );
}

export function AutomotiveSection({ articles }) {
  const { t, pick } = useLanguage();
  const feature = articles.find((a) => a.stats) ?? articles[0];
  if (!feature) return null;
  const rest = articles.filter((a) => a.slug !== feature.slug);

  return (
    <section id="automotive" data-testid="automotive-section" className="px-6 sm:px-10 lg:px-14 py-16 lg:py-24 border-b border-white/10 bg-surface">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold">{t("autoEyebrow")}</p>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-tight text-zinc-50">{t("autoTitle")}</h2>
      </Reveal>
      <div className="mt-10 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Reveal>
          <Link to={`/articolo/${feature.slug}`} data-testid={`automotive-card-${feature.slug}`} className="group grid h-full border border-white/10 bg-carbon sm:grid-cols-2 hover:border-red-500/40 transition-colors duration-300">
            <div className="relative h-64 sm:h-auto overflow-hidden">
              <img src={feature.image_url} alt={pick(feature.image_alt)} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
            </div>
            <div className="flex flex-col p-6">
              <h3 className="font-display text-2xl font-bold uppercase tracking-tight leading-tight text-zinc-50 group-hover:text-red-400 transition-colors duration-300">{pick(feature.title)}</h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400 line-clamp-4">{pick(feature.excerpt)}</p>
              {feature.stats && (
                <div className="mt-auto pt-6 grid gap-4" data-testid="automotive-spec-bar">
                  <SpecBar label={t("specPower")} value={feature.stats.power} ratio={0.86} delay={0.1} />
                  <SpecBar label={t("specWeight")} value={feature.stats.weight} ratio={0.62} delay={0.18} />
                  <SpecBar label={t("specAccel")} value={feature.stats.accel} ratio={0.9} delay={0.26} />
                  <SpecBar label={t("specSound")} value={feature.stats.sound} ratio={0.78} delay={0.34} />
                </div>
              )}
            </div>
          </Link>
        </Reveal>
        <div className="grid gap-5">
          {rest.map((a, i) => (
            <Reveal key={a.slug} delay={0.1 + i * 0.08}>
              <Link to={`/articolo/${a.slug}`} data-testid={`automotive-card-${a.slug}`} className="group flex gap-4 border border-white/10 bg-carbon p-4 hover:border-red-500/40 transition-colors duration-300">
                <div className="h-24 w-32 shrink-0 overflow-hidden">
                  <img src={a.image_url} alt={pick(a.image_alt)} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                </div>
                <div className="flex flex-col justify-center">
                  <h3 className="font-display text-lg font-bold uppercase tracking-tight leading-tight text-zinc-50 group-hover:text-red-400 transition-colors duration-300">{pick(a.title)}</h3>
                  <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">{a.author} · {a.read_time}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
