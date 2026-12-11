// The site's look: the page turn, the night knob and the colour picked in the hero or the
// playground. It applies to every toggle on every page, follows other tabs, and is remembered.
// The shape and the size stay with the playground's preview, because they change the layout.
import { FUN, loadFun } from "./fun-register";

export interface Look {
  transition?: string;
  night?: "dim";
  colour?: string;
}

const KEY = "ntt-site-look";
const OLD_KEY = "ntt-site-transition";
const TRANSITIONS = new Set<string>(["none", "fade", "circle", "sunrise", "flag", ...FUN]);
const COLOUR = /^#[0-9a-f]{6}$/i;
const PREVIEW = "[data-preview-toggle]";

// Each toggle's own page turn from the server, to go back to when the look is reset.
const served = new WeakMap<Element, string | null>();

function clean(value: unknown): Look {
  const raw = (value ?? {}) as Record<string, unknown>;
  const look: Look = {};
  if (typeof raw.transition === "string" && TRANSITIONS.has(raw.transition)) look.transition = raw.transition;
  if (raw.night === "dim") look.night = "dim";
  if (typeof raw.colour === "string" && COLOUR.test(raw.colour)) look.colour = raw.colour;
  return look;
}

export function readLook(): Look {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return clean(JSON.parse(saved));
    return clean({ transition: localStorage.getItem(OLD_KEY) });
  } catch {
    return {};
  }
}

let current = readLook();
const listeners = new Set<(look: Look) => void>();

/** Calls back now and on every change, from this page or another tab. */
export function onLook(listener: (look: Look) => void) {
  listeners.add(listener);
  listener(current);
}

function apply(look: Look) {
  if (look.transition && (FUN as readonly string[]).includes(look.transition)) void loadFun();
  const root = document.documentElement;
  if (look.colour) root.style.setProperty("--ntt-crimson", look.colour);
  else root.style.removeProperty("--ntt-crimson");
  for (const toggle of document.querySelectorAll("nepali-theme-toggle")) {
    if (toggle.matches(PREVIEW)) continue;
    if (!served.has(toggle)) served.set(toggle, toggle.getAttribute("transition"));
    const transition = look.transition ?? served.get(toggle);
    if (transition) toggle.setAttribute("transition", transition);
    else toggle.removeAttribute("transition");
    if (look.night) toggle.setAttribute("night", look.night);
    else toggle.removeAttribute("night");
  }
  for (const listener of listeners) listener(look);
}

/** Changes part of the look, applies it everywhere and remembers it. */
export function setLook(change: Partial<Look>) {
  current = clean({ ...current, ...change });
  try {
    localStorage.removeItem(OLD_KEY);
    if (Object.keys(current).length) localStorage.setItem(KEY, JSON.stringify(current));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the look holds for this page only.
  }
  apply(current);
}

export function resetLook() {
  current = {};
  setLook({});
}

window.addEventListener("storage", (event: StorageEvent) => {
  if (event.key !== KEY && event.key !== null) return;
  current = readLook();
  apply(current);
});

apply(current);
