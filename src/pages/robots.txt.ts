/** The whole site may be read by search engines; the page of an address that does not exist says by itself that it may not be listed. */
import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap.xml", site).href}\n`);
