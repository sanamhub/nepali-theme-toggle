// nepali-theme-toggle.sanam.me: one static page plus the files agents and tools read (llms.txt,
// skill.md, index.md, the shadcn registry under /r/). Served by a Cloudflare Worker (wrangler.jsonc).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { defineConfig, fontProviders } from "astro/config";
import { STYLES, themeScript } from "nepali-theme-toggle";

const require = createRequire(import.meta.url);

// The Latin subset's unicode range, read from the package so it always matches its files.
const latinCss = readFileSync(require.resolve("@fontsource-variable/anek-latin/wght.css"), "utf8");
const latinRange = latinCss
  .split("@font-face")
  .find((block) => block.includes("-latin-wght-normal.woff2"))
  ?.match(/unicode-range:\s*([^;]+);/)?.[1]
  .split(",")
  .map((part) => part.trim());
if (!latinRange) throw new Error("astro.config.mjs: no latin subset in @fontsource-variable/anek-latin");

// Content-Security-Policy: Astro hashes the scripts and styles it bundles; the head script and the
// style in each server-drawn toggle are inline, so their hashes are added here. The element's own
// styles are adopted stylesheets and need nothing.
const sha256 = (text) => `sha256-${createHash("sha256").update(text).digest("base64")}`;

export default defineConfig({
  site: "https://nepali-theme-toggle.sanam.me",
  security: {
    csp: {
      scriptDirective: { hashes: [sha256(themeScript())] },
      styleDirective: { hashes: [sha256(STYLES)] },
    },
  },
  trailingSlash: "ignore",
  build: { format: "directory", inlineStylesheets: "always" },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Anek Latin",
      cssVariable: "--font-latin",
      fallbacks: ["system-ui", "sans-serif"],
      optimizedFallbacks: true,
      options: {
        variants: [
          {
            src: ["@fontsource-variable/anek-latin/files/anek-latin-latin-wght-normal.woff2"],
            weight: "100 800",
            style: "normal",
            display: "swap",
            unicodeRange: latinRange,
          },
        ],
      },
    },
    {
      // One weight, cut to the site's own Nepali strings (scripts/subset-devanagari.ts). It is
      // preloaded and never swapped in after the first paint ("optional"): the Nepali labels sit
      // above the fold, and a late swap from a wider system font re-wraps them and moves the page.
      provider: fontProviders.local(),
      name: "Anek Devanagari",
      cssVariable: "--font-deva",
      fallbacks: [],
      optimizedFallbacks: false,
      options: {
        variants: [
          {
            src: ["./src/fonts/anek-devanagari-600-subset.woff2"],
            weight: "600",
            style: "normal",
            display: "optional",
            unicodeRange: ["U+0900-097F", "U+200C-200D", "U+25CC"],
          },
        ],
      },
    },
  ],
});
