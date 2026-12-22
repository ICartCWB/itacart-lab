/** The site map of the search engines: every page, in each language, with the address of the other one. */
import type { APIRoute } from "astro";
import { allPages, alternates } from "../site/pages";

export const GET: APIRoute = ({ site }) => {
  const entries = allPages.flatMap((page) => {
    const same = alternates(page, site!);
    const links = same.map(([language, address]) => `    <xhtml:link rel="alternate" hreflang="${language}" href="${address}"/>\n`).join("");
    return same.filter(([language]) => language !== "x-default").map(([, address]) => `  <url>\n    <loc>${address}</loc>\n${links}  </url>\n`);
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("")}</urlset>\n`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
