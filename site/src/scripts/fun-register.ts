// Registers the site's playful page turns under their names, so the toggles accept them in their
// transition attribute. Their code (src/scripts/fun.ts) loads the first time one is picked or played.
import { defineTransition } from "nepali-theme-toggle";
import type { Fun } from "./fun";

export const FUN: readonly Fun[] = ["dhunga", "ghanti", "batti", "changa"];

let loading: Promise<typeof import("./fun")> | undefined;
export const loadFun = () => {
  loading ??= import("./fun");
  return loading;
};

for (const name of FUN) {
  defineTransition(name, async (update, options) => (await loadFun()).run(name, update, options));
}
