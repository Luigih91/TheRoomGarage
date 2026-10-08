import { createContext, useContext, useState } from "react";

const LanguageContext = createContext(null);

export const UI = {
  edition: { it: "Edizione Italia", en: "Italian Edition" },
  verticalOf: { it: "Magazine · Verticale CLDIVULGO", en: "Magazine · A CLDIVULGO Vertical" },
  nextRace: { it: "Prossima gara: GP d'Italia · Monza", en: "Next race: Italian GP · Monza" },
  readFeature: { it: "Leggi il Dossier", en: "Read the Feature" },
  heroKicker: { it: "Storia di copertina", en: "Cover Story" },
  latestEyebrow: { it: "Dalla redazione", en: "From the newsroom" },
  latestTitle: { it: "Ultimi articoli", en: "Latest Articles" },
  all: { it: "Tutti", en: "All" },
  f1Eyebrow: { it: "Verticale · Massima serie", en: "Vertical · The Pinnacle" },
  f1Title: { it: "Formula 1", en: "Formula 1" },
  standingsTitle: { it: "Classifica piloti", en: "Drivers' Standings" },
  standingsNote: { it: "Dati di esempio · Stagione 2026", en: "Sample data · 2026 Season" },
  pitWallQuote: {
    it: "«Il giro perfetto non esiste. Esiste solo quello che nessun altro ha ancora osato.»",
    en: "'The perfect lap does not exist. Only the one nobody else has dared yet.'",
  },
  pitWallSource: { it: "The Room Garage · Nota editoriale", en: "The Room Garage · Editorial note" },
  motoEyebrow: { it: "Due ruote e marathon racing", en: "Two wheels & marathon racing" },
  motoTitle: { it: "Motorsport", en: "Motorsport" },
  tabAll: { it: "Tutti", en: "All" },
  autoEyebrow: { it: "The Driving Room · Prove su strada", en: "The Driving Room · Road Tests" },
  autoTitle: { it: "Automotive", en: "Automotive" },
  specPower: { it: "Potenza", en: "Power" },
  specWeight: { it: "Peso", en: "Weight" },
  specAccel: { it: "0–100 km/h", en: "0–100 km/h" },
  specSound: { it: "Sound", en: "Sound" },
  videoEyebrow: { it: "Documentari e onboard originali", en: "Original documentaries & onboards" },
  videoTitle: { it: "Garage Cinema", en: "Garage Cinema" },
  videoPreview: { it: "Anteprima video — player in arrivo", en: "Video preview — player coming soon" },
  newsEyebrow: { it: "The Paddock Dispatch", en: "The Paddock Dispatch" },
  newsTitle: {
    it: "La newsletter del giovedì sera",
    en: "The Thursday night dispatch",
  },
  newsDesc: {
    it: "Analisi telemetriche inedite, retroscena dal box e racconti d'archivio. Ogni settimana, direttamente nella tua casella.",
    en: "Exclusive telemetry analysis, behind-the-scenes from the pit lane and archive stories. Every week, straight to your inbox.",
  },
  newsProof: {
    it: "Iscrizione gratuita · cancellazione in un clic",
    en: "Free subscription · one-click unsubscribe",
  },
  newsPlaceholder: { it: "La tua email", en: "Your email" },
  newsButton: { it: "Iscriviti", en: "Subscribe" },
  newsConsent: {
    it: "Accetto l'informativa privacy e acconsento al trattamento dei dati.",
    en: "I accept the privacy policy and consent to data processing.",
  },
  newsSuccess: { it: "Benvenuto nel Paddock. Iscrizione confermata.", en: "Welcome to the Paddock. Subscription confirmed." },
  newsError: { it: "Qualcosa è andato storto. Riprova.", en: "Something went wrong. Please try again." },
  newsInvalid: { it: "Inserisci un'email valida e accetta la privacy.", en: "Enter a valid email and accept the privacy policy." },
  footerSections: { it: "Sezioni", en: "Sections" },
  footerLegal: { it: "Note legali", en: "Legal" },
  footerPrivacy: { it: "Privacy & Cookie Policy", en: "Privacy & Cookie Policy" },
  footerContacts: { it: "Contatti di redazione", en: "Editorial contacts" },
  footerPublisher: {
    it: "Una produzione editoriale indipendente di CLDIVULGO. Tutti i diritti riservati.",
    en: "An independent editorial production by CLDIVULGO. All rights reserved.",
  },
  footerComing: {
    it: "Piattaforma Club e Fanta F1 — in arrivo nel 2027",
    en: "Club Platform & Fantasy F1 — coming in 2027",
  },
  searchSoon: { it: "Ricerca in arrivo", en: "Search coming soon" },
  menu: { it: "Menu", en: "Menu" },
  close: { it: "Chiudi", en: "Close" },
  calEyebrow: { it: "Calendario · Formula 1 · 2026", en: "Calendar · Formula 1 · 2026" },
  calTitle: { it: "Verso il prossimo Gran Premio", en: "Countdown to the next Grand Prix" },
  calDays: { it: "Giorni", en: "Days" },
  calHours: { it: "Ore", en: "Hrs" },
  calMin: { it: "Min", en: "Min" },
  calSec: { it: "Sec", en: "Sec" },
  calRound: { it: "Round", en: "Round" },
  calNote: { it: "Date indicative · calendario dimostrativo", en: "Indicative dates · demo calendar" },
  readMeter: { it: "Tempo di lettura", en: "Read time" },
  relatedTitle: { it: "Correlati", en: "Related stories" },
  backHome: { it: "Torna alla home", en: "Back to home" },
  notFound: { it: "Articolo non trovato", en: "Article not found" },
  notFoundDesc: {
    it: "Il contenuto che cerchi non è disponibile o è stato spostato.",
    en: "The content you are looking for is unavailable or has been moved.",
  },
  catEyebrow: { it: "Verticale editoriale", en: "Editorial vertical" },
  publishedOn: { it: "Pubblicato il", en: "Published on" },
  lapLabel: { it: "Giro", en: "Lap" },
  shareLabel: { it: "Condividi", en: "Share" },
  linkCopied: { it: "Link copiato negli appunti", en: "Link copied to clipboard" },
  authorEyebrow: { it: "Redazione", en: "Newsroom" },
  authorStories: { it: "Tutti gli articoli", en: "All stories" },
  authorNotFound: { it: "Autore non trovato", en: "Author not found" },
  newsroom: { it: "La Redazione", en: "The Newsroom" },
  newsroomEyebrow: { it: "Le firme di The Room Garage", en: "The voices of The Room Garage" },
  newsroomDesc: {
    it: "The Room Garage è una verticale editoriale indipendente pubblicata da CLDIVULGO, dedicata a Formula 1, motorsport e cultura automotive.",
    en: "The Room Garage is an independent editorial vertical published by CLDIVULGO, covering Formula 1, motorsport and automotive culture.",
  },
  newsroomTeamNote: {
    it: "In questa fase i contenuti sono firmati collettivamente dalla Redazione. I singoli autori, con ruoli, biografie e pagine personali, saranno presentati progressivamente man mano che il progetto editoriale cresce.",
    en: "At this stage, content is collectively bylined by the editorial team. Individual authors, with roles, biographies and personal pages, will be introduced progressively as the editorial project grows.",
  },
  newsroomArchiveCta: { it: "Archivio completo degli articoli", en: "Full story archive" },
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("it");
  const t = (key) => UI[key]?.[lang] ?? key;
  const pick = (field) => {
    if (!field) return "";
    if (typeof field === "string") return field;
    return field[lang] ?? field.it ?? "";
  };
  return (
    <LanguageContext.Provider value={{ lang, setLang, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
