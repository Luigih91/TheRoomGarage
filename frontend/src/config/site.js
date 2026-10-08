export const SITE = {
  name: "The Room Garage",
  shortName: "TRG",
  domain: "theroomgarage.it",
  url: process.env.REACT_APP_SITE_URL || "https://theroomgarage.it",
  publisher: "CLDIVULGO",
  tagline: {
    it: "Velocità, Ingegneria e Cultura del Motorsport",
    en: "Speed, Engineering & Motorsport Culture",
  },
};

export const CATEGORIES = [
  { slug: "f1", label: { it: "Formula 1", en: "Formula 1" } },
  { slug: "motogp", label: { it: "MotoGP", en: "MotoGP" } },
  { slug: "motorsport", label: { it: "Motorsport", en: "Motorsport" } },
  { slug: "automotive", label: { it: "Automotive", en: "Automotive" } },
  { slug: "video", label: { it: "Video", en: "Video" } },
];

export const NAV_SECTIONS = [
  { slug: "f1", label: { it: "Formula 1", en: "Formula 1" } },
  { slug: "motorsport", label: { it: "Motorsport", en: "Motorsport" } },
  { slug: "automotive", label: { it: "Automotive", en: "Automotive" } },
  { slug: "video", label: { it: "Video", en: "Video" } },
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
