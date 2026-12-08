// Cuts Anek Devanagari down to what the site shows: one weight (600) and the characters in
// src/data/nepali.ts with the shaping features that join them, so conjuncts like ण्ड and न्द्र
// still form. About 38 KB instead of 250 KB, and only fetched when Devanagari is on screen.
// Needs uv (for fonttools). Run after changing a Nepali string: bun scripts/subset-devanagari.ts
import { mkdtempSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NE } from "../src/data/nepali.ts";

const require = createRequire(import.meta.url);
const source = require.resolve(
  "@fontsource-variable/anek-devanagari/files/anek-devanagari-devanagari-wght-normal.woff2",
);
const instance = join(mkdtempSync(join(tmpdir(), "anek-")), "anek-600.ttf");
const text = Array.from(new Set(Object.values(NE).join(""))).join("");
const features =
  "akhn,rphf,blwf,half,pstf,vatu,cjct,nukt,init,pres,abvs,blws,psts,haln,rkrf,locl,ccmp,kern,dist,abvm,blwm,mark,mkmk";

function fonttools(...args: string[]) {
  const run = Bun.spawnSync(["uvx", "--from", "fonttools[woff]", ...args], { stdout: "inherit", stderr: "inherit" });
  if (run.exitCode !== 0) process.exit(run.exitCode ?? 1);
}

fonttools("fonttools", "varLib.instancer", source, "wght=600", "-o", instance, "-q");
fonttools(
  "pyftsubset",
  instance,
  `--text=${text}`,
  `--layout-features=${features}`,
  "--flavor=woff2",
  "--output-file=src/fonts/anek-devanagari-600-subset.woff2",
);
