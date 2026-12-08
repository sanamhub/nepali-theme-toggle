// How the page turns from one theme to the other. Each transition runs the theme change inside a
// view transition and animates the new page in over the old one: a crossfade, a circle that opens
// from the toggle, the sun rising or night falling across the page, or the flag's outline growing
// out of the toggle until it covers the screen. Without view transitions, or with reduced motion,
// the theme simply changes.

import { flagOutline } from "./glyphs.js";

export type TransitionName = "none" | "fade" | "circle" | "sunrise" | "flag";

export const TRANSITIONS: readonly TransitionName[] = ["none", "fade", "circle", "sunrise", "flag"];

/** True for a known transition name. */
export function isTransition(value: unknown): value is TransitionName {
  return typeof value === "string" && (TRANSITIONS as readonly string[]).includes(value);
}

/** How long each transition takes by default, in milliseconds. */
export const DEFAULT_DURATION: Record<TransitionName, number> = {
  none: 0,
  fade: 400,
  circle: 650,
  sunrise: 750,
  flag: 950,
};

export interface TransitionOptions {
  /** Where the circle and the flag grow from, in viewport pixels. Default: the viewport's centre. */
  origin?: { x: number; y: number };
  /** The theme being switched to, which sets the sunrise's direction. */
  to?: "light" | "dark";
  /** Milliseconds. Default per transition, see `DEFAULT_DURATION`. */
  duration?: number;
  /** An element to lift out of the page's snapshot, so it animates live above the transition. */
  lift?: HTMLElement;
}

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const STYLE_ID = "nepali-theme-toggle-transitions";
// The clip transitions draw the new page over the old one without the default crossfade.
const CSS = `html.ntt-clip::view-transition-old(root),html.ntt-clip::view-transition-new(root){animation:none;mix-blend-mode:normal}
html.ntt-clip::view-transition-new(root){z-index:2}
html.ntt-fade::view-transition-old(root),html.ntt-fade::view-transition-new(root){animation-duration:var(--ntt-vt-duration,400ms);animation-timing-function:ease}
::view-transition-group(ntt-lifted),::view-transition-new(ntt-lifted){animation:none}
::view-transition-old(ntt-lifted){display:none}
::view-transition-group(ntt-lifted){z-index:3}`;

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.append(style);
}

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
  if (name === "none" || prefersStill()) {
    update();
    return;
  }
  ensureStyle();
  const root = document.documentElement;
  const duration = options.duration ?? DEFAULT_DURATION[name];
  const kind = name === "fade" ? "ntt-fade" : "ntt-clip";
  root.classList.add(kind);
  root.style.setProperty("--ntt-vt-duration", `${duration}ms`);
  if (options.lift) options.lift.style.viewTransitionName = "ntt-lifted";

  const transition = document.startViewTransition(update);
  try {
    if (name !== "fade") {
      await transition.ready;
      const frames = keyframes(name, options);
      root.animate(
        { clipPath: frames },
        {
          duration,
          easing: name === "flag" ? "cubic-bezier(0.65, 0, 0.35, 1)" : EASE,
          pseudoElement: "::view-transition-new(root)",
        },
      );
    }
    await transition.finished;
  } catch {
    // Skipped (another transition started, or the document was hidden): the theme still changed.
  } finally {
    root.classList.remove(kind);
    root.style.removeProperty("--ntt-vt-duration");
    if (options.lift) options.lift.style.viewTransitionName = "";
  }
}

/** The clip-path keyframes for a transition, in the current viewport. */
export function keyframes(name: Exclude<TransitionName, "none" | "fade">, options: TransitionOptions = {}): string[] {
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
  // The flag grows from the toggle, anchored in its lower pennant, then opens into the full screen:
  // every point of the outline moves to a corner or an edge, so the last frame is the whole page.
  const anchor = [0.3, 1.0] as const;
  const at = (scale: number) =>
    flagOutline.map(([px, py]) => [x + (px - anchor[0]) * scale, y + (py - anchor[1]) * scale] as const);
  const pad = 2;
  const cover: ReadonlyArray<readonly [number, number]> = [
    [-pad, height + pad], // A
    [width + pad, height + pad], // B
    [width + pad, height / 2], // E, on the right edge, so the notch closes
    [width + pad, -pad], // G
    [-pad, -pad], // C
  ];
  const polygon = (points: ReadonlyArray<readonly [number, number]>) =>
    `polygon(${points.map(([px, py]) => `${px.toFixed(1)}px ${py.toFixed(1)}px`).join(", ")})`;
  return [polygon(at(0)), polygon(at(Math.min(width, height) * 0.55)), polygon(cover)];
}
