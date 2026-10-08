export const SITE = {
  name: "The Room Garage",
  shortName: "TRG",
  domain: "theroomgarage.it",
  url: process.env.REACT_APP_SITE_URL || "https://theroomgarage.it",
  publisher: "CLDIVULGO",
  macroArea: "SPORT",
  tagline: {
    it: "Velocità, Ingegneria e Cultura del Motorsport",
    en: "Speed, Engineering & Motorsport Culture",
  },
};

// Ecosystem model: CLDIVULGO (publisher) -> SPORT (macro-area) -> The Room Garage (brand).
export const ECOSYSTEM = {
  publisher: "CLDIVULGO",
  macroArea: "SPORT",
  brand: "The Room Garage",
};

export const CATEGORIES = [
  { slug: "f1", label: { it: "Formula 1", en: "Formula 1" } },
  { slug: "wec", label: { it: "WEC", en: "WEC" } },
  { slug: "rally", label: { it: "Rally", en: "Rally" } },
  { slug: "formule-minori", label: { it: "Formule Minori", en: "Junior Formulae" } },
  { slug: "motogp", label: { it: "MotoGP", en: "MotoGP" } },
  { slug: "motobike", label: { it: "Motobike", en: "Motobike" } },
  { slug: "automotive", label: { it: "Automotive", en: "Automotive" } },
  { slug: "video", label: { it: "Garage Cinema", en: "Garage Cinema" } },
];

export const NAV_SECTIONS = [
  { slug: "f1", to: "/categoria/f1", label: { it: "Formula 1", en: "Formula 1" }, primary: true },
  { slug: "wec", to: "/categoria/wec", label: { it: "WEC", en: "WEC" } },
  { slug: "rally", to: "/categoria/rally", label: { it: "Rally", en: "Rally" } },
  { slug: "formule-minori", to: "/categoria/formule-minori", label: { it: "Formule Minori", en: "Junior Formulae" } },
  { slug: "motogp", to: "/categoria/motogp", label: { it: "MotoGP", en: "MotoGP" } },
  { slug: "motobike", to: "/categoria/motobike", label: { it: "Motobike", en: "Motobike" } },
  { slug: "automotive", to: "/categoria/automotive", label: { it: "Automotive", en: "Automotive" } },
  { slug: "video", to: "/categoria/video", label: { it: "Garage Cinema", en: "Garage Cinema" } },
  { slug: "podcast", to: "/podcast", label: { it: "Podcast", en: "Podcast" } },
];

// Editorial section -> championships shown in its data panels.
export const SECTION_CHAMPIONSHIPS = {
  f1: ["f1"],
  wec: ["wec"],
  rally: ["wrc"],
  "formule-minori": ["f2", "f3", "formula-regional"],
  motogp: ["motogp"],
  motobike: ["moto2", "moto3", "worldsbk"],
};

export const SERIES_TEASERS = [
  { section: "motogp", champ: "motogp" },
  { section: "wec", champ: "wec" },
  { section: "rally", champ: "wrc" },
  { section: "formule-minori", champ: "f2" },
  { section: "motobike", champ: "worldsbk" },
];

export const categoryLabel = (slug) =>
  CATEGORIES.find((c) => c.slug === slug)?.label ?? { it: slug, en: slug };

export const authorSlug = (name) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
