import { routes } from "../lib/routes";
import { xml } from "../lib/feeds";
export const GET = ({ site }) => new Response(
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  routes.filter(route => route.editorialStatus !== "demo").map(route => `<url><loc>${xml(new URL(route.path, site))}</loc></url>`).join("") + "</urlset>",
  { headers: { "Content-Type": "application/xml; charset=utf-8" } }
);
