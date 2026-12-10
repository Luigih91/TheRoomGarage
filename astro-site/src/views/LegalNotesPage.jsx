import { Link } from "../lib/navigation";
import { Masthead } from "../components/Masthead";
import { Footer } from "../components/Footer";
import { Seo } from "../components/Seo";
import { Breadcrumb } from "../components/Breadcrumb";
import { Reveal } from "../components/Reveal";
import { useLanguage } from "../i18n/LanguageContext";

const SECTIONS = [
  {
    id: "legge-62",
    title: "Nota ai sensi della Legge n. 62 del 7.03.2001",
    body: [
      "Questo sito non rappresenta una testata giornalistica in quanto viene aggiornato senza alcuna periodicità. Non può pertanto considerarsi un prodotto editoriale ai sensi della Legge n. 62 del 7.03.2001.",
    ],
  },
  {
    id: "natura",
    title: "Natura del progetto",
    body: [
      "The Room Garage è un progetto personale indipendente, a carattere amatoriale e divulgativo, attualmente privo di finalità commerciali. I contenuti sono realizzati per passione e per condividere informazioni e approfondimenti sul motorsport e sul mondo automotive.",
    ],
  },
  {
    id: "marchi",
    title: "Indipendenza e marchi di terzi",
    body: [
      "The Room Garage è un progetto indipendente e non rappresenta ufficialmente la Formula 1, la FIA, i team, i campionati o gli altri marchi eventualmente citati nei contenuti. Nomi, denominazioni e marchi di terzi appartengono ai rispettivi titolari e sono utilizzati, ove pertinente, a fini identificativi e informativi.",
    ],
  },
  {
    id: "fonti-dati",
    title: "Fonti dei dati sportivi",
    body: [
      "I calendari di Formula 1 rimandano alla fonte ufficiale. Le classifiche e i risultati F1 disponibili sono adattati da Jolpica-F1, con licenza CC BY-NC-SA 4.0. Per le altre discipline sono citati gli organizzatori dei dati verificati.",
      "La disponibilità tecnica dei dati tramite una fonte non costituisce certificazione di conformità legale né autorizzazione automatica alla pubblicazione: prima di qualsiasi futura attività commerciale, le condizioni di utilizzo dei dati saranno verificate e rinegoziate con i rispettivi titolari.",
    ],
    links: [
      { label: "jolpi.ca", url: "https://jolpi.ca" },
      { label: "Licenza CC BY-NC-SA 4.0", url: "https://creativecommons.org/licenses/by-nc-sa/4.0/" },
    ],
  },
  {
    id: "privacy-rimando",
    title: "Privacy e cookie",
    body: [
      "Per il trattamento dei dati personali, i diritti dell'interessato e l'informativa su cookie e strumenti di tracciamento si rimanda alla Privacy & Cookie Policy.",
    ],
    internal: { label: "Vai alla Privacy & Cookie Policy", to: "/privacy" },
  },
  {
    id: "trasparenza",
    title: "Nota di trasparenza",
    body: [
      "Le presenti note hanno finalità informative e di trasparenza verso i lettori. Non costituiscono consulenza legale né certificazione di conformità normativa, e non esimono dagli obblighi applicabili.",
    ],
  },
];

const EN = {
  "legge-62": {
    "title": "Notice under Italian Law No. 62 of 7 March 2001",
    "body": [
      "This site is updated without a regular publication schedule and is not a registered periodical. It is not considered an editorial product under Italian Law No. 62 of 7 March 2001."
    ]
  },
  "natura": {
    "title": "About the project",
    "body": [
      "The Room Garage is an independent, non-commercial personal project about motorsport and automotive culture."
    ]
  },
  "marchi": {
    "title": "Independence and third-party marks",
    "body": [
      "The Room Garage is independent and does not officially represent Formula 1, the FIA, teams or championships. Third-party marks belong to their owners and are used for identification where appropriate."
    ]
  },
  "fonti-dati": {
    "title": "Sports data sources",
    "body": [
      "Formula 1 calendars reference the official championship. Available F1 standings and session results are adapted from Jolpica-F1 under CC BY-NC-SA 4.0. Other disciplines cite their organisers for verified material.",
      "Any future commercial use requires a separate review of the applicable terms and permissions."
    ]
  },
  "privacy-rimando": {
    "title": "Privacy and cookies",
    "body": [
      "See the Privacy & Cookie Policy for information on data processing, individual rights, cookies and tracking."
    ]
  },
  "trasparenza": {
    "title": "Transparency notice",
    "body": [
      "These notes inform readers. They do not constitute legal advice or certification of compliance, and do not remove applicable obligations."
    ]
  }
};

export default function LegalNotesPage() {
  const { t, lang } = useLanguage();
  const sections = lang === "en" ? SECTIONS.map(section => ({ ...section, ...EN[section.id] })) : SECTIONS;

  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="legal-notes-page">
      <Seo title={t("footerLegalNotes")} description={lang === "it" ? "Note legali di The Room Garage" : "The Room Garage legal notes"} path="/note-legali" />
      <Masthead />
      <main id="content" className="px-6 sm:px-10 lg:px-14 py-14 lg:py-20 max-w-5xl">
        <Reveal>
          <Breadcrumb items={[{ label: t("breadcrumbHome"), to: "/" }, { label: t("footerLegalNotes") }]} />
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-red-400 font-semibold" data-testid="legal-eyebrow">
            The Room Garage · {t("footerLegalNotes")}
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="legal-title">
            {t("footerLegalNotes")}
          </h1>
        </Reveal>
        <div className="mt-14 space-y-14 max-w-3xl">
          {sections.map((section, i) => (
            <Reveal key={section.id} delay={Math.min(i * 0.05, 0.2)}>
              <section data-testid={`legal-section-${section.id}`} className="border-l-2 border-red-500/60 pl-5 sm:pl-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-red-400 font-semibold">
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
                      <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" data-testid={`legal-link-${section.id}`} className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 underline decoration-white/20 underline-offset-4 hover:text-red-400 transition-colors">
                        {l.label}
                      </a>
                    ))}
                  </div>
                )}
                {section.internal && (
                  <Link to={section.internal.to} data-testid="legal-to-privacy-link" className="mt-4 inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-red-400 underline decoration-red-500/30 underline-offset-4 hover:text-red-300 transition-colors">
                    {lang === "it" ? section.internal.label : "Read the Privacy & Cookie Policy"}
                  </Link>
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
