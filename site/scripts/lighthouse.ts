// Lighthouse on dist/: bun run build && bun run lighthouse. The bar: 100 in every category and
// performance 95 or more, on a simulated phone and a desktop, median of three runs.
import { fileURLToPath } from "node:url";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";
import desktopConfig from "lighthouse/core/config/desktop-config.js";
import { run } from "./lighthouse-runner.mjs";

await run({
  site: "nepali-theme-toggle.sanam.me",
  dist: fileURLToPath(new URL("../dist/", import.meta.url)),
  pages: ["/"],
  lighthouse,
  chromeLauncher,
  desktopConfig,
});
