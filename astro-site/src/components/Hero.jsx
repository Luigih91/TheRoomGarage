import { useRef } from "react";
import { Link } from "../lib/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Clock, User } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { categoryLabel } from "../config/site";

export function Hero({ article }) {
  const { t, pick } = useLanguage();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const words = pick(article.title).split(" ");

  return (
    <section ref={ref} data-testid="hero-featured-story" className="relative border-b border-white/10">
      <div className="grid lg:grid-cols-[1.55fr_1fr]">
        <div className="relative h-[46vh] sm:h-[58vh] lg:h-[78vh] overflow-hidden">
          <motion.img
            src={article.image_url}
            alt={pick(article.image_alt)}
            style={{ y: imgY }}
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 h-[125%] w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#08090B] hidden lg:block" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-transparent to-transparent lg:hidden" />
          <div className="absolute top-5 left-5 flex items-center gap-2 border border-white/15 bg-black/50 backdrop-blur-md px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-300" data-testid="hero-telemetry-badge">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
            {pick(article.image_credit)}
          </div>
        </div>

        <div className="relative flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-14 lg:py-16 bg-carbon">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="font-mono text-xs uppercase tracking-[0.3em] text-red-400 font-semibold"
            data-testid="hero-kicker"
          >
            {article.editorial_status === "demo" && "DEMO · "}{t("heroKicker")} · {pick(categoryLabel(article.category))}
          </motion.p>
          <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight text-zinc-50" data-testid="hero-title">
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden align-bottom pb-1 -mb-1">
                <motion.span
                  className="inline-block"
                  initial={{ y: "115%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.3 + i * 0.04, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                >
                  {w}&nbsp;
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.7 }}
            className="mt-6 text-base leading-relaxed text-zinc-400 max-w-md"
            data-testid="hero-excerpt"
          >
            {pick(article.excerpt)}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.7 }}
            className="mt-6 flex flex-wrap items-center gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400"
            data-testid="hero-meta"
          >
            <span className="flex items-center gap-1.5"><User size={12} className="text-red-400" />{article.author}</span>
            <span className="flex items-center gap-1.5"><Clock size={12} className="text-red-400" />{article.read_time}</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.7 }}>
            <Link
              to={`/articolo/${article.slug}`}
              data-testid="hero-read-cta"
              className="group mt-8 inline-flex items-center gap-3 border border-red-500/60 px-7 py-3.5 font-display text-sm font-bold uppercase tracking-[0.2em] text-zinc-50 hover:bg-red-500 transition-colors duration-300"
            >
              {t("readFeature")}
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1.5" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
