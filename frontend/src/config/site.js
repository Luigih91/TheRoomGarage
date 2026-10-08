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
// Future CLDIVULGO portal will link here from its SPORT section; nothing here is
// hard-wired to the future CLDIVULGO domain.
export const ECOSYSTEM = {
  publisher: "CLDIVULGO",
  macroArea: "SPORT",
  brand: "The Room Garage",
};

export const CATEGORIES = [
  { slug: "f1", label: { it: "Formula 1", en: "Formula 1" } },
  { slug: "motogp", label: { it: "MotoGP", en: "MotoGP" } },
  { slug: "motorsport", label: { it: "Motorsport", en: "Motorsport" } },
  { slug: "automotive", label: { it: "Automotive", en: "Automotive" } },
  { slug: "video", label: { it: "Video", en: "Video" } },
];

export const NAV_SECTIONS = [
  { slug: "f1", to: "/categoria/f1", label: { it: "Formula 1", en: "Formula 1" } },
  { slug: "motorsport", to: "/categoria/motorsport", label: { it: "Motorsport", en: "Motorsport" } },
  { slug: "automotive", to: "/categoria/automotive", label: { it: "Automotive", en: "Automotive" } },
  { slug: "video", to: "/categoria/video", label: { it: "Video", en: "Video" } },
  { slug: "podcast", to: "/podcast", label: { it: "Podcast", en: "Podcast" } },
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
