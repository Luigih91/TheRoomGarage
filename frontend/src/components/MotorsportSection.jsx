import { useState } from "react";
import { Link } from "react-router-dom";
import { Gauge } from "lucide-react";
import { Reveal } from "./Reveal";
import { useLanguage } from "../i18n/LanguageContext";

const TABS = [
  { slug: "all", label: { it: "Tutti", en: "All" } },
  { slug: "motogp", label: { it: "MotoGP", en: "MotoGP" } },
  { slug: "motorsport", label: { it: "WEC / Endurance", en: "WEC / Endurance" } },
];

export function MotorsportSection({ articles }) {
  const { t, pick } = useLanguage();
  const [tab, setTab] = useState("all");
  const shown = (tab === "all" ? articles : articles.filter((a) => a.category === tab)).slice(0, 3);

  return (
    <section id="motorsport" data-testid="motorsport-section" className="px-6 sm:px-10 lg:px-14 py-16 lg:py-24 border-b border-white/10">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold">{t("motoEyebrow")}</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-tight text-zinc-50">{t("motoTitle")}</h2>
          </div>
          <div className="flex gap-2" data-testid="motorsport-tabs">
            {TABS.map((tb) => (
              <button
                key={tb.slug}
                type="button"
                data-testid={`motorsport-tab-${tb.slug}`}
                onClick={() => setTab(tb.slug)}
                className={`border px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 ${
                  tab === tb.slug ? "border-red-500 bg-red-500 text-white" : "border-white/15 text-zinc-400 hover:text-zinc-100 hover:border-red-500/50"
                }`}
              >
                {pick(tb.label)}
              </button>
            ))}
          </div>
        </div>
      </Reveal>
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((a, i) => (
          <Reveal key={a.slug} delay={i * 0.08}>
            <Link to={`/articolo/${a.slug}`} data-testid={`motorsport-card-${a.slug}`} className="group relative block h-[380px] overflow-hidden border border-white/10">
              <img src={a.image_url} alt={pick(a.title)} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-[#08090B]/30 to-transparent" />
              <div className="absolute top-4 right-4 flex items-center gap-1.5 border border-white/15 bg-black/50 backdrop-blur-md px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-telemetry">
                <Gauge size={10} />
                {a.category === "motogp" ? "64° lean" : "24H"}
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="font-display text-2xl font-bold uppercase tracking-tight leading-tight text-zinc-50 group-hover:text-red-400 transition-colors duration-300">{pick(a.title)}</h3>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">{a.author} · {a.read_time}</p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
