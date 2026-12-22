// @ts-check
import { defineConfig, envField, fontProviders } from "astro/config";

import tailwindcss from "@tailwindcss/vite";
import mdx from "@astrojs/mdx";
import icon from "astro-icon";
import expressiveCode from "astro-expressive-code";
import sitemap from "@astrojs/sitemap";
import remarkWikiLink from "remark-wiki-link";
import remarkWikiLinks from "./src/plugins/remark-wiki-links.mjs";

// https://astro.build/config
export default defineConfig({
  // IMPORTANT: Change this to your deployed site URL
  site: "https://helloswx.top",

  // giscus loads `public/giscus-theme.css` cross-origin from its iframe
  // (https://giscus.app), so dev/preview must answer with a CORS header.
  // On Netlify this is handled by `public/_headers` instead.
  server: {
    headers: {
      "Access-Control-Allow-Origin": "*",
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [
    expressiveCode({
      themeCssSelector: (theme) => `.${theme.type}`,
      themes: ["material-theme-darker", "material-theme-lighter"],
    }),
    mdx(),
    icon(),
    sitemap(),
  ],

  markdown: {
    remarkPlugins: [
      // Parses wikitext-style `[[...]]` links into `wikiLink` nodes.
      // Use `|` for aliases so `:` stays available for encyclopedia prefixes.
      [remarkWikiLink, { aliasDivider: "|" }],
      // Resolves encyclopedia prefixes and emits regular Markdown links.
      remarkWikiLinks,
    ],
  },

  env: {
    schema: {
      UMAMI_URL: envField.string({
        context: "server",
        access: "public",
        optional: true,
      }),
      UMAMI_WEBSITE_ID: envField.string({
        context: "server",
        access: "public",
        optional: true,
      }),
    },
  },

  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Space Grotesk",
      cssVariable: "--font-display",
    },
  ],
});
