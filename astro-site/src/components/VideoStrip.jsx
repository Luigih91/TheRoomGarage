import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Play, X } from "lucide-react";
import { Reveal } from "./Reveal";
import { useLanguage } from "../i18n/LanguageContext";

export function VideoStrip({ videos }) {
  const { t, pick } = useLanguage();
  const [active, setActive] = useState(null);
  const close = useRef(null);

  useEffect(() => {
    if (!active) return;
    const previouslyFocused = document.activeElement;
    close.current?.focus();
    const dismiss = event => { if (event.key === "Escape") setActive(null); };
    window.addEventListener("keydown", dismiss);
    return () => {
      window.removeEventListener("keydown", dismiss);
      previouslyFocused?.focus();
    };
  }, [active]);

  return (
    <section id="video" data-testid="multimedia-strip" className="py-16 lg:py-24 border-b border-white/10">
      <Reveal className="px-6 sm:px-10 lg:px-14">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-red-400 font-semibold">{t("videoEyebrow")}</p>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-tight text-zinc-50">{t("videoTitle")}</h2>
      </Reveal>
      <div className="mt-10 flex gap-5 overflow-x-auto no-scrollbar px-6 sm:px-10 lg:px-14 pb-2" data-testid="video-strip-scroll">
        {videos.map((v, i) => (
          <Reveal key={v.slug} delay={i * 0.08} className="shrink-0">
            <button
              type="button"
              onClick={() => setActive(v)}
              data-testid={`video-card-${v.slug}`}
              className="group relative block w-[300px] sm:w-[380px] text-left"
            >
              <div className="relative h-[210px] sm:h-[240px] overflow-hidden border border-white/10">
                <img src={v.image_url} alt={pick(v.image_alt)} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors duration-300" />
                <span className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-black/50 backdrop-blur-md text-white transition-all duration-300 group-hover:scale-110 group-hover:bg-red-500 group-hover:border-red-500">
                  <Play size={18} fill="currentColor" />
                </span>
                <span className="absolute bottom-3 right-3 bg-black/70 px-2 py-1 font-mono text-[10px] tracking-[0.15em] text-zinc-200">{v.duration}</span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold uppercase tracking-tight leading-tight text-zinc-100 group-hover:text-red-400 transition-colors duration-300">{pick(v.title)}</h3>
            </button>
          </Reveal>
        ))}
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
            onClick={() => setActive(null)}
            data-testid="video-lightbox"
          >
            <motion.div
              initial={{ scale: 0.92, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 24 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-3xl border border-white/15 bg-surface"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="video-lightbox-title"
            >
              <div className="relative">
              <img src={active.image_url} alt={pick(active.image_alt)} className="aspect-video w-full object-cover" />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="border border-white/20 bg-black/60 backdrop-blur-md px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.25em] text-zinc-300">
                  {t("videoPreview")} · {active.duration} · {pick(active.image_credit)}
                </span>
              </div>
              </div>
              <div className="flex items-center justify-between gap-4 p-5">
                <h3 id="video-lightbox-title" className="font-display text-xl font-bold uppercase tracking-tight text-zinc-50">{pick(active.title)}</h3>
                <button
                  type="button"
                  ref={close}
                  data-testid="video-lightbox-close"
                  aria-label={t("close")}
                  onClick={() => setActive(null)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 text-zinc-300 hover:border-red-500 hover:text-red-400 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
