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
      "Il modulo della newsletter in questa anteprima è dimostrativo. L’indirizzo inserito non viene inviato o conservato.",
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
      "Il selettore non usa cookie: la preferenza di lingua (italiano/inglese) è conservata nello storage di sessione della scheda e permette di navigare nello stesso idioma.",
      "L’anteprima privata usa cookie di autenticazione. Se in futuro verranno introdotti strumenti di tracciamento, questa informativa sarà aggiornata e il consenso raccolto ove richiesto.",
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

const EN = {
  "titolare": {
    "title": "Data controller",
    "body": [
      "The Room Garage (theroomgarage.it) is the data controller. Contact info@theroomgarage.it."
    ]
  },
  "newsletter": {
    "title": "Data collected: The Paddock Dispatch newsletter",
    "body": [
      "The newsletter form in this preview is a demonstration. The address you enter is neither transmitted nor stored."
    ]
  },
  "diritti": {
    "title": "Your rights",
    "body": [
      "Under Articles 15–22 of the GDPR you may exercise your rights of access, rectification, erasure, restriction, portability and objection.",
      "You can withdraw consent at any time by contacting info@theroomgarage.it. Erasure will follow without undue delay and does not affect the lawfulness of processing before withdrawal.",
      "You may also lodge a complaint with the Italian Data Protection Authority."
    ]
  },
  "cookie": {
    "title": "Cookies and tracking",
    "body": [
      "The editorial site does not use profiling cookies, analytics cookies or third-party tracking.",
      "Your Italian or English preference is held in the tab’s session storage so it stays consistent while you navigate.",
      "The private preview uses authentication cookies. If third-party tracking is introduced in future, this notice will be updated and consent obtained where required."
    ]
  },
  "nota": {
    "title": "Notice",
    "body": [
      "This notice is for information and transparency. It does not constitute legal advice or certification of compliance."
    ]
  }
};

export default function PrivacyPage() {
  const { t, lang } = useLanguage();
  const sections = lang === "en" ? SECTIONS.map(section => ({ ...section, ...EN[section.id] })) : SECTIONS;

  return (
    <div className="min-h-screen bg-carbon text-zinc-100" data-testid="privacy-page">
      <Seo title={lang === "it" ? "Privacy e cookie" : "Privacy & Cookie Policy"} description={lang === "it" ? "Informativa privacy e cookie di The Room Garage." : "The Room Garage privacy and cookie notice."} path="/privacy" />
      <Masthead />
      <main id="content" className="px-6 sm:px-10 lg:px-14 py-14 lg:py-20 max-w-5xl">
        <Reveal>
          <Breadcrumb items={[{ label: t("breadcrumbHome"), to: "/" }, { label: lang === "it" ? "Privacy e cookie" : "Privacy & Cookie Policy" }]} />
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-red-400 font-semibold" data-testid="privacy-eyebrow">
            The Room Garage · GDPR Reg. UE 2016/679
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-zinc-50" data-testid="privacy-title">
            {lang === "it" ? "Privacy e cookie" : "Privacy & Cookie Policy"}
          </h1>
        </Reveal>
        <div className="mt-14 space-y-14 max-w-3xl">
          {sections.map((section, i) => (
            <Reveal key={section.id} delay={Math.min(i * 0.05, 0.2)}>
              <section data-testid={`privacy-section-${section.id}`} className="border-l-2 border-red-500/60 pl-5 sm:pl-7">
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
                      <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" data-testid={`privacy-link-${section.id}`} className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 underline decoration-white/20 underline-offset-4 hover:text-red-400 transition-colors">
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
