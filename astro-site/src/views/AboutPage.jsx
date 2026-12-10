import { Link } from "../lib/navigation";
import { ArrowUpRight, Users, Mic } from "lucide-react";
import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { Breadcrumb } from "../components/Breadcrumb";
import { Reveal } from "../components/Reveal";
import { useLanguage } from "../i18n/LanguageContext";
import { ECOSYSTEM } from "../config/site";

const SECTIONS = [
  {
    id: "origins",
    title: { it: "La nascita di The Room Garage", en: "How The Room Garage began" },
    body: [
      {
        it: "The Room Garage nasce da una passione per il motorsport, per la Formula 1 e per tutto ciò che ruota attorno al mondo delle competizioni automobilistiche.",
        en: "The Room Garage was born from a passion for motorsport, for Formula 1 and for everything that revolves around the world of motor racing.",
      },
      {
        it: "L'idea è creare uno spazio digitale in cui curiosità, informazioni, approfondimenti e racconti possano convivere, offrendo agli appassionati un punto di riferimento accessibile e riconoscibile.",
        en: "The idea is to create a digital space where curiosity, information, in-depth analysis and stories can coexist, offering enthusiasts an accessible and recognisable point of reference.",
      },
      {
        it: "Il progetto prende forma come iniziativa personale e amatoriale: un percorso da costruire nel tempo, con attenzione ai contenuti, alla qualità delle informazioni e al piacere di raccontare il mondo dei motori.",
        en: "The project takes shape as a personal, amateur initiative: a journey to build over time, with care for the content, the quality of the information and the pleasure of telling the story of the motor world.",
      },
    ],
  },
  {
    id: "vision",
    title: { it: "La nostra visione", en: "Our vision" },
    body: [
      {
        it: "Vogliamo raccontare il motorsport andando oltre il risultato della gara. Ci interessano le strategie, i protagonisti, la tecnologia, le storie, i retroscena documentati e i dettagli che rendono ogni competizione unica.",
        en: "We want to tell the story of motorsport beyond the race result. We care about strategies, protagonists, technology, stories, documented behind-the-scenes and the details that make every competition unique.",
      },
      {
        it: "La Formula 1 rappresenta il punto di partenza, ma la visione di The Room Garage è più ampia: esplorare progressivamente altre categorie motoristiche e il mondo automotive, seguendo l'evoluzione del progetto e gli interessi della community.",
        en: "Formula 1 is the starting point, but The Room Garage's vision is broader: progressively exploring other racing categories and the automotive world, following the project's evolution and the community's interests.",
      },
      {
        it: "L'obiettivo è divulgare, informare e alimentare la passione, mantenendo un approccio indipendente, chiaro e rispettoso delle fonti.",
        en: "The goal is to inform and share knowledge, feeding the passion while keeping an independent, clear approach that respects its sources.",
      },
    ],
  },
  {
    id: "independent",
    title: { it: "Un progetto amatoriale e indipendente", en: "An amateur, independent project" },
    body: [
      {
        it: "The Room Garage è attualmente un progetto personale, amatoriale e non commerciale, realizzato per passione e finalità divulgative.",
        en: "The Room Garage is currently a personal, amateur and non-commercial project, created out of passion and for outreach purposes.",
      },
      {
        it: "Nella fase attuale non sono previste forme di monetizzazione quali pubblicità remunerata, sponsorizzazioni, affiliazioni commerciali o vendita di prodotti e servizi.",
        en: "At this stage no forms of monetisation are planned, such as paid advertising, sponsorships, commercial affiliations or the sale of products and services.",
      },
      {
        it: "Eventuali cambiamenti futuri alla natura del progetto saranno valutati separatamente, tenendo conto degli adempimenti applicabili prima di introdurre attività commerciali o altre forme di ricavo.",
        en: "Any future changes to the nature of the project will be assessed separately, taking into account the applicable requirements before introducing commercial activities or other forms of revenue.",
      },
      {
        it: "La gestione del progetto avviene al di fuori dell'attività lavorativa e senza utilizzare risorse, strumenti o informazioni riservate appartenenti a terzi o a enti di appartenenza.",
        en: "The project is managed outside of any work activity and without using resources, tools or confidential information belonging to third parties or affiliated organisations.",
      },
    ],
  },
  {
    id: "cldivulgo",
    title: { it: "Il rapporto con CLDIVULGO", en: "The relationship with CLDIVULGO" },
    body: [
      {
        it: "The Room Garage si inserisce nell'ambito SPORT del progetto divulgativo CLDIVULGO, con una propria identità visiva e un focus specifico sul motorsport e sul mondo automotive.",
        en: "The Room Garage sits within the SPORT area of the CLDIVULGO outreach project, with its own visual identity and a specific focus on motorsport and the automotive world.",
      },
      {
        it: "L'obiettivo è sviluppare un ambiente riconoscibile e coerente, capace di crescere gradualmente mantenendo al centro la divulgazione e la passione per i motori.",
        en: "The goal is to develop a recognisable, coherent environment, able to grow gradually while keeping outreach and the passion for motors at its centre.",
      },
    ],
  },
  {
    id: "sources",
    title: { it: "Fonti, accuratezza e indipendenza", en: "Sources, accuracy and independence" },
    body: [
      {
        it: "Cerchiamo di privilegiare informazioni attendibili, fonti identificabili e contenuti verificabili. Quando opportuno, indichiamo le fonti utilizzate e segnaliamo eventuali aggiornamenti o correzioni.",
        en: "We try to favour reliable information, identifiable sources and verifiable content. Where appropriate, we indicate the sources used and flag any updates or corrections.",
      },
      {
        it: "I contenuti hanno finalità informative e divulgative. Errori, imprecisioni o informazioni divenute obsolete possono essere segnalati attraverso gli eventuali canali di contatto presenti sul sito.",
        en: "Content has an informative and outreach purpose. Errors, inaccuracies or outdated information can be reported through any contact channels available on the site.",
      },
    ],
  },
  {
    id: "no-affiliation",
    title: { it: "Indipendenza e assenza di affiliazione ufficiale", en: "Independence and no official affiliation" },
    body: [
      {
        it: "The Room Garage è un progetto indipendente e non rappresenta ufficialmente la Formula 1, la FIA, i team, i campionati o gli altri marchi eventualmente citati nei contenuti. Nomi, denominazioni e marchi di terzi appartengono ai rispettivi titolari e sono utilizzati, ove pertinente, a fini identificativi e informativi.",
        en: "The Room Garage is an independent project and does not officially represent Formula 1, the FIA, the teams, the championships or any other brands mentioned in its content. Third-party names and trademarks belong to their respective owners and are used, where relevant, for identification and information purposes.",
      },
    ],
  },
];

export default function AboutPage() {
  const { t, pick } = useLanguage();

  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="about-page">
      <Seo title={t("aboutTitle")} description={t("aboutMetaDesc")} path="/chi-siamo" />
      <Masthead />
      <main id="content" className="px-6 sm:px-10 lg:px-14 py-14 lg:py-20 max-w-5xl">
        <Reveal>
          <Breadcrumb items={[{ label: t("breadcrumbHome"), to: "/" }, { label: t("aboutTitle") }]} />
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-red-400 font-semibold" data-testid="about-ecosystem">
            {ECOSYSTEM.publisher} · {ECOSYSTEM.macroArea} · {ECOSYSTEM.brand}
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="about-title">
            {t("aboutTitle")}
          </h1>
        </Reveal>
        <div className="mt-14 space-y-14 max-w-3xl">
          {SECTIONS.map((section, i) => (
            <Reveal key={section.id} delay={Math.min(i * 0.05, 0.2)}>
              <section data-testid={`about-section-${section.id}`} className="border-l-2 border-red-500/60 pl-5 sm:pl-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-red-400 font-semibold">
                  {String.fromCharCode(65 + i)}
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-zinc-50">
                  {pick(section.title)}
                </h2>
                <div className="mt-5 space-y-4 text-base sm:text-lg leading-relaxed text-zinc-300">
                  {section.body.map((p, j) => (
                    <p key={j}>{pick(p)}</p>
                  ))}
                </div>
              </section>
            </Reveal>
          ))}
        </div>
        <div className="mt-16 grid gap-5 sm:grid-cols-2 max-w-3xl">
          <Reveal delay={0.1}>
            <Link to="/redazione" data-testid="about-redazione-link" className="group flex h-full items-center justify-between border border-white/10 bg-surface p-6 hover:border-red-500/40 transition-colors duration-300">
              <span className="flex items-center gap-3">
                <Users size={18} className="text-red-400" />
                <span className="font-display text-xl font-bold uppercase tracking-tight text-zinc-50 group-hover:text-red-400 transition-colors">{t("aboutCtaRedazione")}</span>
              </span>
              <ArrowUpRight size={16} className="text-zinc-400 group-hover:text-red-400 transition-colors" />
            </Link>
          </Reveal>
          <Reveal delay={0.16}>
            <Link to="/podcast" data-testid="about-podcast-link" className="group flex h-full items-center justify-between border border-white/10 bg-surface p-6 hover:border-red-500/40 transition-colors duration-300">
              <span className="flex items-center gap-3">
                <Mic size={18} className="text-red-400" />
                <span className="font-display text-xl font-bold uppercase tracking-tight text-zinc-50 group-hover:text-red-400 transition-colors">{t("aboutCtaPodcast")}</span>
              </span>
              <ArrowUpRight size={16} className="text-zinc-400 group-hover:text-red-400 transition-colors" />
            </Link>
          </Reveal>
        </div>
      </main>
      <Footer />
    </div>
  );
}
