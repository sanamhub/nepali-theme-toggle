// How the page turns from one theme to the other: a crossfade, a circle that opens from the toggle,
// the sun rising or night falling across the page, or Nepal's flag sweeping across from its hoist,
// the new theme led by the flag's two pennants. Runs the theme change inside a view transition; without view
// transitions, or with reduced motion, the change is instant.
// From nepali-theme-toggle (https://nepali-theme-toggle.sanam.me), MIT.

export type ThemeTransition = "none" | "fade" | "circle" | "sunrise" | "flag";

const DURATION: Record<ThemeTransition, number> = { none: 0, fade: 400, circle: 650, sunrise: 750, flag: 950 };

// The flag's outline, base one unit wide, y down: A, B, E, G, C from Schedule 1 of the Constitution.
type Point = readonly [number, number];
const FLAG: ReadonlyArray<Point> = [
  [0, 4 / 3],
  [1, 4 / 3],
  [1 - Math.SQRT1_2, 4 / 3 - Math.SQRT1_2],
  [1, 4 / 3 - Math.SQRT1_2],
  [0, 0],
];

const CSS = `html.ntt-clip::view-transition-old(root),html.ntt-clip::view-transition-new(root){animation:none;mix-blend-mode:normal}
html.ntt-clip::view-transition-new(root){z-index:2}
html.ntt-fade::view-transition-old(root),html.ntt-fade::view-transition-new(root){animation-duration:var(--ntt-vt-duration,400ms);animation-timing-function:var(--ntt-vt-easing,ease)}
::view-transition-group(ntt-lifted),::view-transition-new(ntt-lifted){animation:none}
::view-transition-old(ntt-lifted){display:none}
::view-transition-group(ntt-lifted){z-index:3}`;

// Adopted rather than a <style> element, so a strict Content-Security-Policy does not block it.
let adopted = false;
function ensureStyle() {
  if (adopted) return;
  adopted = true;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(CSS);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}

// A second click while a transition runs starts a new one and the browser skips the first: only
// the latest cleans up, and only one element carries the lifted name at a time.
let latest = 0;
let lifted: HTMLElement | null | undefined;

export async function runThemeTransition(
  name: ThemeTransition,
  update: () => void,
  options: { from?: HTMLElement | null; to: "light" | "dark"; duration?: number; easing?: string },
): Promise<void> {
  const still =
    name === "none" ||
    typeof document.startViewTransition !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) return update();

  ensureStyle();
  const id = ++latest;
  const root = document.documentElement;
  // Timing: the options, else --ntt-page-duration and --ntt-page-ease (they inherit, so :root sets
  // them for the whole site), else the transition's own.
  const style = getComputedStyle(options.from ?? document.documentElement);
  const css = /^\s*(\d*\.?\d+)(ms|s)?\s*$/.exec(style.getPropertyValue("--ntt-page-duration"));
  const duration = options.duration ?? (css ? Number(css[1]) * (css[2] === "s" ? 1000 : 1) : DURATION[name]);
  const easing =
    options.easing ||
    style.getPropertyValue("--ntt-page-ease").trim() ||
    (name === "fade" ? "ease" : name === "flag" ? "cubic-bezier(0.65, 0, 0.35, 1)" : "cubic-bezier(0.22, 1, 0.36, 1)");
  root.classList.remove("ntt-fade", "ntt-clip");
  root.classList.add(name === "fade" ? "ntt-fade" : "ntt-clip");
  root.style.setProperty("--ntt-vt-duration", `${duration}ms`);
  root.style.setProperty("--ntt-vt-easing", easing);
  if (lifted && lifted !== options.from) lifted.style.viewTransitionName = "";
  lifted = options.from;
  if (lifted) lifted.style.viewTransitionName = "ntt-lifted";

  const box = options.from?.getBoundingClientRect();
  const x = box ? box.left + box.width / 2 : window.innerWidth / 2;
  const y = box ? box.top + box.height / 2 : window.innerHeight / 2;
  const transition = document.startViewTransition(update);
  try {
    if (name !== "fade") {
      await transition.ready;
      root.animate(
        { clipPath: frames(name, x, y, options.to) },
        {
          duration,
          easing,
          pseudoElement: "::view-transition-new(root)",
        },
      );
    }
    await transition.finished;
  } catch {
    // Skipped by another transition: the theme still changed.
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

function frames(name: ThemeTransition, x: number, y: number, to: "light" | "dark"): string[] {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (name === "circle") {
    const r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    return [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`];
  }
  if (name === "sunrise") {
    return to === "dark" ? ["inset(0 0 100% 0)", "inset(0 0 0 0)"] : ["inset(100% 0 0 0)", "inset(0 0 0 0)"];
  }
  const polygon = (points: ReadonlyArray<readonly [number, number]>) =>
    `polygon(${points.map(([px, py]) => `${px.toFixed(1)}px ${py.toFixed(1)}px`).join(", ")})`;
  // Full height, sliding from the left at one size; the leading edge is the fly side: C to G, back
  // to E, down to B.
  const [a, b, e, g] = FLAG as readonly [Point, Point, Point, Point, Point];
  const scale = h / a[1];
  const at = (left: number) =>
    [
      [-2 - scale, -2],
      [left, -2],
      [left + g[0] * scale, g[1] * scale],
      [left + e[0] * scale, e[1] * scale],
      [left + b[0] * scale, h + 2],
      [-2 - scale, h + 2],
    ] as const;
  return [polygon(at(-2 - scale)), polygon(at(w + 2))];
}
