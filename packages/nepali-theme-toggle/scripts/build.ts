// Builds dist/: the ES modules and their types (tsc), the single-file CDN build (Bun, minified),
// and styles.css (the optional placeholder CSS). Prints the gzipped size of the CDN build.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { HOST_CSS } from "../src/template.ts";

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

const cdn = readFileSync("dist/nepali-theme-toggle.js");
console.log(
  `dist/nepali-theme-toggle.js ${(cdn.length / 1024).toFixed(1)} KB, ${(gzipSync(cdn).length / 1024).toFixed(1)} KB gzipped`,
);
