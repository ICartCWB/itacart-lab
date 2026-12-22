import preact from "@astrojs/preact";
import { defineConfig } from "astro/config";

/** The comments of the sheets are for who reads the code: they do not go to the site. */
const withoutComments = {
  name: "sheets-without-comments",
  generateBundle(_options, bundle) {
    for (const file of Object.values(bundle)) {
      if (file.type === "asset" && file.fileName.endsWith(".css")) {
        file.source = String(file.source).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n{2,}/g, "\n").trimStart();
      }
    }
  },
};

// Static HTML, one file for each address: /why is why.html. Scripts and styles stay in their own files, so that they can be read and checked.
// The sheets are not minified: a minifier writes the values in another way, and the computed style would no longer be the one of the design.
export default defineConfig({
  // The public address of the site, written only here: the canonical address, the other language, the site map and the cards of a shared link read it.
  site: "https://itacart-lab.vercel.app",
  output: "static",
  trailingSlash: "never",
  build: { format: "file", inlineStylesheets: "never" },
  integrations: [preact()],
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 0, cssMinify: false, sourcemap: false }, plugins: [withoutComments] },
});
