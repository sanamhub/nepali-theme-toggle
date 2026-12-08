// Builds dist/: the ES modules and their types (tsc), the single-file CDN build (Bun, minified),
// and styles.css (the optional placeholder CSS). Fails when the CDN build is over its gzipped budget.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { HOST_CSS } from "../src/host-css.ts";

rmSync("dist", { recursive: true, force: true });

const tsc = Bun.spawnSync(["bunx", "tsc", "-p", "tsconfig.json"], { stdout: "inherit", stderr: "inherit" });
if (tsc.exitCode !== 0) process.exit(tsc.exitCode ?? 1);

const bundle = await Bun.build({
  entrypoints: ["src/cdn.ts"],
  outdir: "dist",
  naming: "nepali-theme-toggle.js",
  format: "esm",
  minify: true,
  target: "browser",
});
if (!bundle.success) {
  for (const log of bundle.logs) console.error(log);
  process.exit(1);
}

writeFileSync("dist/styles.css", `${HOST_CSS}\n`);

// The size budget: the whole CDN build, gzipped. Raise it only on purpose.
const BUDGET_KB = 6.5;
const cdn = readFileSync("dist/nepali-theme-toggle.js");
const gzipped = gzipSync(cdn).length / 1024;
console.log(`dist/nepali-theme-toggle.js ${(cdn.length / 1024).toFixed(1)} KB, ${gzipped.toFixed(1)} KB gzipped`);
if (gzipped > BUDGET_KB) {
  console.error(`over the ${BUDGET_KB} KB gzipped budget`);
  process.exit(1);
}
