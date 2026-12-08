// How the page turns from one theme to the other. Each transition runs the theme change inside a
// view transition and animates the new page in over the old one: a crossfade, a circle that opens
// from the toggle, the sun rising or night falling across the page, or the flag sweeping across
// from its hoist, the new theme led by the flag's two pennants. Without view transitions, or with reduced motion,
// the theme simply changes. `defineTransition` adds transitions of your own.

import { flagOutline } from "./glyphs.js";

export type BuiltInTransition = "none" | "fade" | "circle" | "sunrise" | "flag";
/** A built-in transition, or the name of one added with `defineTransition`. */
export type TransitionName = BuiltInTransition | (string & {});

export const TRANSITIONS: readonly BuiltInTransition[] = ["none", "fade", "circle", "sunrise", "flag"];

/**
 * A transition of your own. It must call `update` exactly once, usually inside
 * `document.startViewTransition(update)`, and resolve when its animation ends. It only runs when the
 * browser has view transitions and the visitor has not asked for reduced motion.
 */
export type TransitionRunner = (update: () => void, options: TransitionOptions) => void | Promise<void>;

const custom = new Map<string, TransitionRunner>();

/** Adds a transition under `name`, for the `transition` attribute and `runTransition`. */
export function defineTransition(name: string, run: TransitionRunner): void {
  if ((TRANSITIONS as readonly string[]).includes(name)) throw new Error(`"${name}" is a built-in transition`);
  custom.set(name, run);
}

/** True for a built-in transition name or one added with `defineTransition`. */
export function isTransition(value: unknown): value is TransitionName {
  return typeof value === "string" && ((TRANSITIONS as readonly string[]).includes(value) || custom.has(value));
}

/** How long each transition takes by default, in milliseconds. */
export const DEFAULT_DURATION: Record<BuiltInTransition, number> = {
  none: 0,
  fade: 400,
  circle: 650,
  sunrise: 750,
  flag: 950,
};

export interface TransitionOptions {
  /** Where the circle grows from, in viewport pixels. Default: the viewport's centre. */
  origin?: { x: number; y: number };
  /** The theme being switched to, which sets the sunrise's direction. */
  to?: "light" | "dark";
  /** Milliseconds. Default per transition, see `DEFAULT_DURATION`. */
  duration?: number;
  /** A CSS easing function, such as `"linear"` or `"cubic-bezier(.4, 0, .2, 1)"`. Default per transition. */
  easing?: string;
  /** An element to lift out of the page's snapshot, so it animates live above the transition. */
  lift?: HTMLElement;
}

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const FLAG_EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
// The clip transitions draw the new page over the old one without the default crossfade.
const CSS = `html.ntt-clip::view-transition-old(root),html.ntt-clip::view-transition-new(root){animation:none;mix-blend-mode:normal}
html.ntt-clip::view-transition-new(root){z-index:2}
html.ntt-fade::view-transition-old(root),html.ntt-fade::view-transition-new(root){animation-duration:var(--ntt-vt-duration,400ms);animation-timing-function:var(--ntt-vt-easing,ease)}
::view-transition-group(ntt-lifted),::view-transition-new(ntt-lifted){animation:none}
::view-transition-old(ntt-lifted){display:none}
::view-transition-group(ntt-lifted){z-index:3}`;

// Adopted, not a <style> element, so a strict Content-Security-Policy does not block it.
let adopted = false;
function ensureStyle() {
  if (adopted) return;
  adopted = true;
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(CSS);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  } catch {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.append(style);
  }
}

// A second click while a transition runs starts a new one, and the browser skips the first. Only
// the latest transition cleans up, so the first one's cleanup cannot undo the second one's setup.
let latest = 0;
let lifted: HTMLElement | undefined;

/** True when the visitor asked for less motion, or the browser cannot run view transitions. */
export function prefersStill(): boolean {
  return (
    typeof document === "undefined" ||
    typeof document.startViewTransition !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Runs `update` (the theme change) with the named transition. Resolves when the animation ends,
 * or at once when it cannot run.
 */
export async function runTransition(
  name: TransitionName,
  update: () => void,
  options: TransitionOptions = {},
): Promise<void> {
  if (name === "none" || prefersStill() || !isTransition(name)) {
    update();
    return;
  }
  const run = custom.get(name);
  if (run) {
    await run(update, options);
    return;
  }
  const builtIn = name as Exclude<BuiltInTransition, "none">;
  const id = ++latest;
  ensureStyle();
  const root = document.documentElement;
  const duration = options.duration ?? DEFAULT_DURATION[builtIn];
  const easing = options.easing ?? (builtIn === "fade" ? "ease" : builtIn === "flag" ? FLAG_EASE : EASE);
  root.classList.remove("ntt-fade", "ntt-clip");
  root.classList.add(builtIn === "fade" ? "ntt-fade" : "ntt-clip");
  root.style.setProperty("--ntt-vt-duration", `${duration}ms`);
  root.style.setProperty("--ntt-vt-easing", easing);
  // Two elements with the same view-transition-name would make the browser skip the transition.
  if (lifted && lifted !== options.lift) lifted.style.viewTransitionName = "";
  lifted = options.lift;
  if (lifted) lifted.style.viewTransitionName = "ntt-lifted";

  const transition = document.startViewTransition(update);
  try {
    if (builtIn !== "fade") {
      await transition.ready;
      const frames = keyframes(builtIn, options);
      root.animate(
        { clipPath: frames },
        {
          duration,
          easing,
          pseudoElement: "::view-transition-new(root)",
        },
      );
    }
    await transition.finished;
  } catch {
    // Skipped (another transition started, or the document was hidden): the theme still changed.
  } finally {
    if (id === latest) {
      root.classList.remove("ntt-fade", "ntt-clip");
      root.style.removeProperty("--ntt-vt-duration");
      root.style.removeProperty("--ntt-vt-easing");
      if (lifted) lifted.style.viewTransitionName = "";
      lifted = undefined;
    }
  }
}

type Point = readonly [number, number];

/** The clip-path keyframes for a transition, in the current viewport. */
export function keyframes(
  name: Exclude<BuiltInTransition, "none" | "fade">,
  options: TransitionOptions = {},
): string[] {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const { x, y } = options.origin ?? { x: width / 2, y: height / 2 };

  if (name === "circle") {
    const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    return [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`];
  }
  if (name === "sunrise") {
    // Night falls from the top; the sun rises from the bottom.
    return options.to === "dark" ? ["inset(0 0 100% 0)", "inset(0 0 0 0)"] : ["inset(100% 0 0 0)", "inset(0 0 0 0)"];
  }
  // The flag sweeps across from the hoist (the left), full height. Its leading edge is the flag's fly
  // side, from Schedule 1: down from the top of the hoist to the upper pennant's point G, back to E,
  // down to the lower pennant's point B. The shape slides at one size, so nothing stretches.
  const [a, b, e, g] = flagOutline as readonly [Point, Point, Point, Point, Point];
  const scale = height / a[1]; // the flag is as tall as the viewport
  const pad = 2;
  const at = (left: number) =>
    [
      [-pad - scale, -pad],
      [left, -pad],
      [left + g[0] * scale, g[1] * scale],
      [left + e[0] * scale, e[1] * scale],
      [left + b[0] * scale, height + pad],
      [-pad - scale, height + pad],
    ] as const;
  const polygon = (points: ReadonlyArray<readonly [number, number]>) =>
    `polygon(${points.map(([px, py]) => `${px.toFixed(1)}px ${py.toFixed(1)}px`).join(", ")})`;
  return [polygon(at(-pad - scale)), polygon(at(width + pad))];
}
