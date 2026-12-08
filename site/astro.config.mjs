// nepali-theme-toggle.sanam.me: one static page plus the files agents and tools read (llms.txt,
// skill.md, index.md, the shadcn registry under /r/). Served by a Cloudflare Worker (wrangler.jsonc).
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { defineConfig, fontProviders } from "astro/config";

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

export default defineConfig({
  site: "https://nepali-theme-toggle.sanam.me",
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
      // One weight, cut to the site's own Nepali strings (scripts/subset-devanagari.ts).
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
            display: "swap",
            unicodeRange: ["U+0900-097F", "U+200C-200D", "U+25CC"],
          },
        ],
      },
    },
  ],
});
