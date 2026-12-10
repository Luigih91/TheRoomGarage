import taxonomy from "../../content/categories.json";

export const SITE = {
  name: "The Room Garage",
  shortName: "TRG",
  domain: "theroomgarage.it",
  url: "https://theroomgarage.it",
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

export const CATEGORIES = taxonomy.entries;

export const NAV_SECTIONS = [
  ...CATEGORIES.map(category => ({
    ...category,
    to: `/categoria/${category.slug}`,
    primary: category.slug === "f1",
  })),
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
