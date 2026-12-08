// How the page turns from one theme to the other: a crossfade, a circle that opens from the toggle,
// the sun rising or night falling across the page, or the outline of Nepal's flag growing from the
// toggle until it covers the screen. Runs the theme change inside a view transition; without view
// transitions, or with reduced motion, the change is instant.
// From nepali-theme-toggle (https://nepali-theme-toggle.sanam.me), MIT.

export type ThemeTransition = "none" | "fade" | "circle" | "sunrise" | "flag";

const DURATION: Record<ThemeTransition, number> = { none: 0, fade: 400, circle: 650, sunrise: 750, flag: 950 };

// The flag's outline, base one unit wide, y down: A, B, E, G, C from Schedule 1 of the Constitution.
const FLAG: ReadonlyArray<readonly [number, number]> = [
  [0, 4 / 3],
  [1, 4 / 3],
  [1 - Math.SQRT1_2, 4 / 3 - Math.SQRT1_2],
  [1, 4 / 3 - Math.SQRT1_2],
  [0, 0],
];

const CSS = `html.ntt-clip::view-transition-old(root),html.ntt-clip::view-transition-new(root){animation:none;mix-blend-mode:normal}
html.ntt-clip::view-transition-new(root){z-index:2}
html.ntt-fade::view-transition-old(root),html.ntt-fade::view-transition-new(root){animation-duration:var(--ntt-vt-duration,400ms)}
::view-transition-group(ntt-lifted),::view-transition-new(ntt-lifted){animation:none}
::view-transition-old(ntt-lifted){display:none}
::view-transition-group(ntt-lifted){z-index:3}`;

export async function runThemeTransition(
  name: ThemeTransition,
  update: () => void,
  options: { from?: HTMLElement | null; to: "light" | "dark"; duration?: number },
): Promise<void> {
  const still =
    name === "none" ||
    typeof document.startViewTransition !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) return update();

  if (!document.getElementById("ntt-transitions")) {
    const style = document.createElement("style");
    style.id = "ntt-transitions";
    style.textContent = CSS;
    document.head.append(style);
  }
  const root = document.documentElement;
  const duration = options.duration ?? DURATION[name];
  const kind = name === "fade" ? "ntt-fade" : "ntt-clip";
  root.classList.add(kind);
  root.style.setProperty("--ntt-vt-duration", `${duration}ms`);
  if (options.from) options.from.style.viewTransitionName = "ntt-lifted";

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
          easing: name === "flag" ? "cubic-bezier(0.65, 0, 0.35, 1)" : "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    }
    await transition.finished;
  } catch {
    // Skipped by another transition: the theme still changed.
  } finally {
    root.classList.remove(kind);
    root.style.removeProperty("--ntt-vt-duration");
    if (options.from) options.from.style.viewTransitionName = "";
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
  const at = (scale: number) => FLAG.map(([px, py]) => [x + (px - 0.3) * scale, y + (py - 1) * scale] as const);
  const cover = [
    [-2, h + 2],
    [w + 2, h + 2],
    [w + 2, h / 2],
    [w + 2, -2],
    [-2, -2],
  ] as const;
  return [polygon(at(0)), polygon(at(Math.min(w, h) * 0.55)), polygon(cover)];
}
