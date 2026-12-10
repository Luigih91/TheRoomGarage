import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { Breadcrumb } from "../components/Breadcrumb";
import { Reveal } from "../components/Reveal";
import { useLanguage } from "../i18n/LanguageContext";

const SECTIONS = [
  {
    id: "titolare",
    title: "Titolare del trattamento",
    body: [
      "Titolare del trattamento è il progetto The Room Garage (theroomgarage.it), contattabile all'indirizzo email info@theroomgarage.it.",
    ],
  },
  {
    id: "newsletter",
    title: "Dati raccolti: la newsletter The Paddock Dispatch",
    body: [
      "L'unico dato personale raccolto dal sito è l'indirizzo email fornito volontariamente per iscriversi alla newsletter The Paddock Dispatch, insieme al consenso espresso al momento dell'iscrizione.",
      "Finalità: invio della newsletter con aggiornamenti e contenuti del sito. Base giuridica: consenso dell'interessato (art. 6, paragrafo 1, lettera a, del Regolamento UE 2016/679 — GDPR).",
      "Conservazione: l'indirizzo email è conservato fino alla revoca del consenso. Il dato non è comunicato a terzi, non è utilizzato per profilazione e non è trasferito al di fuori dell'Unione Europea.",
    ],
  },
  {
    id: "diritti",
    title: "Diritti dell'interessato",
    body: [
      "In qualità di interessato puoi esercitare in ogni momento i diritti previsti dagli articoli 15–22 del GDPR: accesso, rettifica, cancellazione, limitazione del trattamento, portabilità dei dati e opposizione.",
      "Puoi revocare il consenso in qualsiasi momento scrivendo a info@theroomgarage.it: la cancellazione avverrà senza ritardo e senza pregiudicare la liceità del trattamento effettuato prima della revoca.",
      "Hai inoltre il diritto di proporre reclamo al Garante per la protezione dei dati personali.",
    ],
    links: [{ label: "garanteprivacy.it", url: "https://www.garanteprivacy.it" }],
  },
  {
    id: "cookie",
    title: "Cookie e strumenti di tracciamento",
    body: [
      "Questo sito non utilizza cookie di profilazione, cookie analitici o cookie di terze parti, né altri strumenti di tracciamento.",
      "Non viene fatto uso di cookie tecnici né di storage locali del browser: la preferenza di lingua (italiano/inglese) è mantenuta esclusivamente in memoria per la durata della visita e non viene memorizzata sul dispositivo.",
      "In assenza di cookie non tecnici, non è richiesto alcun banner di consenso ai sensi delle Linee guida cookie del Garante del 10 giugno 2021. Se in futuro saranno introdotti servizi di terze parti che utilizzano cookie o strumenti di tracciamento, questa informativa sarà aggiornata e, ove richiesto, il consenso sarà raccolto prima della loro attivazione.",
    ],
  },
  {
    id: "nota",
    title: "Nota",
    body: [
      "La presente informativa ha finalità informative e di trasparenza. Non costituisce consulenza legale né certificazione di conformità normativa.",
    ],
  },
];

export default function PrivacyPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="privacy-page">
      <Seo title="Privacy & Cookie Policy" description="Informativa privacy e cookie di The Room Garage: newsletter, diritti GDPR e assenza di cookie di tracciamento." path="/privacy" />
      <Masthead />
      <main className="px-6 sm:px-10 lg:px-14 py-14 lg:py-20 max-w-5xl">
        <Reveal>
          <Breadcrumb items={[{ label: t("breadcrumbHome"), to: "/" }, { label: "Privacy & Cookie Policy" }]} />
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-red-500 font-semibold" data-testid="privacy-eyebrow">
            The Room Garage · GDPR Reg. UE 2016/679
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="privacy-title">
            Privacy &amp; Cookie Policy
          </h1>
        </Reveal>
        <div className="mt-14 space-y-14 max-w-3xl">
          {SECTIONS.map((section, i) => (
            <Reveal key={section.id} delay={Math.min(i * 0.05, 0.2)}>
              <section data-testid={`privacy-section-${section.id}`} className="border-l-2 border-red-500/60 pl-5 sm:pl-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-red-500 font-semibold">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-zinc-50">{section.title}</h2>
                <div className="mt-5 space-y-4 text-base sm:text-lg leading-relaxed text-zinc-300">
                  {section.body.map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </div>
                {section.links && (
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                    {section.links.map((l) => (
                      <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" data-testid={`privacy-link-${section.id}`} className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500 underline decoration-white/20 underline-offset-4 hover:text-red-400 transition-colors">
                        {l.label}
                      </a>
                    ))}
                  </div>
                )}
              </section>
            </Reveal>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
