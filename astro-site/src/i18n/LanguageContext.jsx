import { createContext, useContext, useEffect, useSyncExternalStore } from "react";

const LanguageContext = createContext(null);

export const UI = {
  edition: { it: "Edizione Italia", en: "Italian Edition" },
  verticalOf: { it: "Area SPORT · Ecosistema CLDIVULGO", en: "SPORT Area · CLDIVULGO Ecosystem" },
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
  newsDemo: { it: "Modulo dimostrativo. L’indirizzo non viene inviato o salvato.", en: "Demo form. Your address is neither sent nor saved." },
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
  footerLegalNotes: { it: "Note legali", en: "Legal notes" },
  footerPrivacy: { it: "Privacy & Cookie Policy", en: "Privacy & Cookie Policy" },
  footerContacts: { it: "Contatti di redazione", en: "Editorial contacts" },
  footerPublisher: {
    it: "The Room Garage è un brand editoriale dell'area SPORT, pubblicato da CLDIVULGO. Tutti i diritti riservati.",
    en: "The Room Garage is an editorial brand in the SPORT area, published by CLDIVULGO. All rights reserved.",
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
    it: "The Room Garage è un brand editoriale autonomo dedicato a Formula 1, motorsport e cultura automotive, parte dell'area SPORT dell'ecosistema CLDIVULGO.",
    en: "The Room Garage is an independent editorial brand covering Formula 1, motorsport and automotive culture, part of the SPORT area of the CLDIVULGO ecosystem.",
  },
  newsroomTeamNote: {
    it: "In questa fase i contenuti sono firmati collettivamente dalla Redazione. I singoli autori, con ruoli, biografie e pagine personali, saranno presentati progressivamente man mano che il progetto editoriale cresce.",
    en: "At this stage, content is collectively bylined by the editorial team. Individual authors, with roles, biographies and personal pages, will be introduced progressively as the editorial project grows.",
  },
  newsroomArchiveCta: { it: "Archivio completo degli articoli", en: "Full story archive" },
  breadcrumbHome: { it: "Home", en: "Home" },
  aboutTitle: { it: "Chi siamo", en: "About" },
  aboutMetaDesc: {
    it: "The Room Garage è un progetto personale, amatoriale e divulgativo dedicato alla Formula 1, al motorsport e al mondo automotive, nell'area SPORT di CLDIVULGO.",
    en: "The Room Garage is a personal, amateur, non-commercial outreach project about Formula 1, motorsport and automotive culture, within CLDIVULGO's SPORT area.",
  },
  aboutCtaRedazione: { it: "La Redazione", en: "The Newsroom" },
  aboutCtaPodcast: { it: "The Room Garage Podcast", en: "The Room Garage Podcast" },
  podcastEyebrow: { it: "Formato audio · The Room Garage", en: "Audio format · The Room Garage" },
  podcastTitle: { it: "The Room Garage Podcast", en: "The Room Garage Podcast" },
  podcastDesc: {
    it: "Le voci del box, in formato audio. Il podcast è un formato editoriale di The Room Garage: gli episodi saranno pubblicati in questa pagina appena disponibili.",
    en: "The voices of the garage, in audio form. The podcast is an editorial format of The Room Garage: episodes will be published on this page as soon as they are available.",
  },
  podcastSoon: { it: "Prima stagione in preparazione", en: "First season in preparation" },
  podcastEmpty: {
    it: "Nessun episodio pubblicato al momento. La struttura è pronta: torna presto.",
    en: "No episodes published yet. The structure is ready: come back soon.",
  },
  podcastFeedLabel: { it: "Feed RSS del podcast", en: "Podcast RSS feed" },
  nextGpLabel: { it: "Prossimo GP", en: "Next GP" },
  lastEvent: { it: "Ultimo evento", en: "Latest event" },
  nextEvent: { it: "Prossimo evento", en: "Next event" },
  seasonEnded: { it: "Stagione 2026 conclusa", en: "2026 season concluded" },
  seasonRestart: { it: "Si riparte", en: "We race again" },
  seasonReview: { it: "Riepilogo stagione 2026", en: "2026 season review" },
  winnersEachGp: { it: "Vincitori di ogni Gran Premio", en: "Winner of every Grand Prix" },
  championDriver: { it: "Campione piloti", en: "Drivers' champion" },
  championTeam: { it: "Campione costruttori", en: "Constructors' champion" },
  racesHeld: { it: "GP disputati", en: "Races held" },
  differentWinners: { it: "Vincitori diversi", en: "Different winners" },
  winsByDriver: { it: "Vittorie e podi per pilota", en: "Wins and podiums by driver" },
  winsByTeam: { it: "Vittorie per team", en: "Wins by team" },
  flLabel: { it: "Giro veloce", en: "Fastest lap" },
  winsShort: { it: "vittorie", en: "wins" },
  podiumsShort: { it: "podi", en: "podiums" },
  updating: { it: "Dati in aggiornamento", en: "Data being updated" },
  updatingNote: {
    it: "Classifiche e risultati saranno pubblicati da una fonte ufficiale verificata.",
    en: "Standings and results will be published from a verified official source.",
  },
  driversStandings: { it: "Classifica piloti", en: "Drivers' standings" },
  constructorsStandings: { it: "Classifica costruttori", en: "Constructors' standings" },
  teamsStandings: { it: "Classifica team", en: "Teams' standings" },
  calendarLabel: { it: "Calendario", en: "Calendar" },
  officialDates: { it: "Calendario pubblicato", en: "Published calendar" },
  datesOnly: { it: "Date gara pubblicate", en: "Published race dates" },
  cancelledEvent: { it: "Annullato", en: "Cancelled" },
  provisionalDate: { it: "Provvisorio", en: "Provisional" },
  calendarUnavailable: { it: "In attesa di un calendario ufficiale verificato", en: "Awaiting a verified official calendar" },
  sportsUnavailable: { it: "Dato verificato non disponibile", en: "Verified data unavailable" },
  sportsUnavailableDetails: { it: "Consulta la fonte ufficiale per gli aggiornamenti.", en: "Check the official source for updates." },
  primaryNav: { it: "Principale", en: "Primary" },
  mobileNav: { it: "Mobile", en: "Mobile" },
  seasonSummary: { it: "Riepilogo stagione", en: "Season review" },
  officialSource: { it: "Fonte ufficiale", en: "Official source" },
  officialStandings: { it: "Classifica ufficiale", en: "Official standings" },
  seriesEyebrow: { it: "Oltre la Formula 1", en: "Beyond Formula 1" },
  seriesTitle: { it: "Le altre serie", en: "The other series" },
  editorialPrep: { it: "Contenuti editoriali in preparazione", en: "Editorial content in preparation" },
  classesLabel: { it: "Classi", en: "Classes" },
  seasonLabel: { it: "Stagione", en: "Season" },
  viewSection: { it: "Vai alla sezione", en: "Open section" },
  calendarUpdating: { it: "Calendario in aggiornamento", en: "Calendar being updated" },
  lastResultLabel: { it: "Ultimo evento — risultato", en: "Latest event — result" },
  sourceLabel: { it: "Fonte", en: "Source" },
  updatedPrefix: { it: "aggiornato al", en: "updated" },
  winnerLabel: { it: "Vincitore", en: "Winner" },
  sessionsTitle: { it: "Risultati per sessione", en: "Session results" },
  roundLabel: { it: "Round", en: "Round" },
  colDriver: { it: "Pilota", en: "Driver" },
  colTime: { it: "Tempo / Gap", en: "Time / Gap" },
  colPoints: { it: "Punti", en: "Points" },
  gridLabel: { it: "Griglia di partenza", en: "Starting grid" },
  staleData: { it: "ultimo dato valido · aggiornamento in corso", en: "last valid data · update in progress" },
};

const languageKey = "trg-language";
const listeners = new Set();
let sessionLanguage;

function storedLanguage() {
  if (sessionLanguage) return sessionLanguage;
  try { return sessionStorage.getItem(languageKey) === "en" ? "en" : "it"; }
  catch { return "it"; }
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setLang(value) {
  if (value !== "it" && value !== "en") return;
  sessionLanguage = value;
  try { sessionStorage.setItem(languageKey, value); } catch {}
  for (const listener of listeners) listener();
}

export function LanguageProvider({ children }) {
  const lang = useSyncExternalStore(subscribe, storedLanguage, () => "it");
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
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
