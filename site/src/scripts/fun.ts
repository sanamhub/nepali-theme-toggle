// The site's playful page turns, nods to Nepal's feeds: a stone thrown into the corner, a bell rung
// over the toggle, load-shedding, a Dashain kite. They live on this site only, not in the package,
// and show how `defineTransition` works. This module loads the first time one of them is picked.
//
// Each one draws its prop in a layer above the page, a fixed element with its own
// view-transition-name, so it keeps moving while the old and new page are snapshots below it.

import type { TransitionOptions } from "nepali-theme-toggle";

export type Fun = "dhunga" | "ghanti" | "batti" | "changa";

const SVG = "http://www.w3.org/2000/svg";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

type Point = { x: number; y: number };

function viewport() {
  return { w: window.innerWidth, h: window.innerHeight };
}

function centre(options: TransitionOptions): Point {
  const { w, h } = viewport();
  return options.origin ?? { x: w / 2, y: h / 2 };
}

// The layer the props move in. Removed when the turn ends.
function layer(): HTMLDivElement {
  const element = document.createElement("div");
  element.className = "fun-layer";
  element.setAttribute("aria-hidden", "true");
  document.body.append(element);
  return element;
}

function svg(parent: Element, markup: string, size: number): SVGSVGElement {
  const element = document.createElementNS(SVG, "svg");
  element.setAttribute("width", String(size));
  element.setAttribute("height", String(size));
  element.setAttribute("viewBox", "-50 -50 100 100");
  element.innerHTML = markup;
  parent.append(element);
  return element;
}

const at = (p: Point, extra = "") => `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) ${extra}`;

// Runs the theme change in a view transition, then `animate` on the root's pseudo-elements.
async function turn(update: () => void, animate: (root: HTMLElement) => void): Promise<void> {
  const root = document.documentElement;
  root.classList.add("fun-turn");
  const transition = document.startViewTransition(update);
  try {
    await transition.ready;
    animate(root);
    await transition.finished;
  } catch {
    // Skipped by another turn: the theme still changed.
  } finally {
    root.classList.remove("fun-turn");
  }
}

const NEW = "::view-transition-new(root)";
const OLD = "::view-transition-old(root)";

function circle(from: Point, radius: number) {
  return `circle(${radius.toFixed(1)}px at ${from.x.toFixed(1)}px ${from.y.toFixed(1)}px)`;
}

function farthest(from: Point) {
  const { w, h } = viewport();
  return Math.hypot(Math.max(from.x, w - from.x), Math.max(from.y, h - from.y));
}

// ढुङ्गा: a stone thrown from the toggle into the top corner. It cracks the page there and the new
// theme breaks through from the crack, while the stone drops away.
async function dhunga(update: () => void, options: TransitionOptions) {
  const from = centre(options);
  const { w, h } = viewport();
  const hit = { x: w - 64, y: 64 };
  const space = layer();
  const stone = svg(
    space,
    `<path d="M-30 6C-34-12-18-30 2-31C22-32 34-16 33 2C32 20 18 31-2 30C-20 29-27 22-30 6Z" fill="#7d838f"/>
     <path d="M-18-16C-10-25 6-26 14-20C4-19-8-13-14-4Z" fill="#a9aeb8"/>
     <path d="M8 24C18 20 26 12 28 2C30 14 22 24 8 24Z" fill="#5f6570"/>`,
    60,
  );
  // An arc from the toggle to the corner, sampled so the stone spins along it.
  const arc = Math.min(220, h * 0.3);
  const frames = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    const p = { x: from.x + (hit.x - from.x) * t - 30, y: from.y + (hit.y - from.y) * t - arc * 4 * t * (1 - t) - 30 };
    return { transform: at(p, `rotate(${(t * 540).toFixed(0)}deg) scale(${(1 - t * 0.25).toFixed(2)})`) };
  });
  await stone.animate(frames, { duration: 520, easing: "cubic-bezier(.35,.1,.6,1)", fill: "forwards" }).finished;

  const crack = svg(
    space,
    `<g fill="none" stroke="#9aa0ab" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path pathLength="1" d="M0 0L-14 9L-22 26L-38 33"/><path pathLength="1" d="M0 0L12 14L14 31"/>
      <path pathLength="1" d="M0 0L-18-6L-36-4L-46-12"/><path pathLength="1" d="M0 0L-6 -16L2 -30"/>
      <path pathLength="1" d="M0 0L18 -4L30 6"/></g>`,
    140,
  );
  crack.style.transform = at({ x: hit.x - 70, y: hit.y - 70 }, "scale(1.6)");
  for (const path of crack.querySelectorAll("path")) {
    path.style.strokeDasharray = "1";
    path.animate({ strokeDashoffset: [1, 0] }, { duration: 160, easing: "ease-out", fill: "forwards" });
  }
  const drop = stone.animate(
    [
      { transform: at({ x: hit.x - 30, y: hit.y - 30 }, "rotate(540deg) scale(.75)") },
      { transform: at({ x: hit.x - 70, y: h + 80 }, "rotate(760deg) scale(.75)") },
    ],
    { duration: 700, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" },
  );
  await turn(update, (root) => {
    root.animate(
      { transform: ["none", "translate(-7px, 5px)", "translate(6px, -4px)", "translate(-3px, 2px)", "none"] },
      { duration: 280, pseudoElement: OLD },
    );
    root.animate(
      { clipPath: [circle(hit, 0), circle(hit, farthest(hit))] },
      { duration: 800, delay: 60, easing: EASE, fill: "backwards", pseudoElement: NEW },
    );
    crack.animate({ opacity: [1, 0] }, { duration: 500, delay: 350, fill: "forwards" });
  });
  await drop.finished.catch(() => {});
  space.remove();
}

// घण्टी: a temple bell drops in over the toggle and rings; each ring sends the new theme further.
async function ghanti(update: () => void, options: TransitionOptions) {
  const from = centre(options);
  const space = layer();
  const size = 92;
  const top = Math.max(from.y - 160, 8);
  const mouth = { x: from.x, y: top + size * 0.82 };
  const bell = svg(
    space,
    `<path d="M0-50V-38" stroke="#8a6a12" stroke-width="4"/>
     <circle cy="-40" r="5" fill="none" stroke="#8a6a12" stroke-width="3"/>
     <path d="M-6-34H6V-28H-6Z" fill="#9a7b17"/>
     <path d="M0-30C-17-30-24-16-25 2C-26 18-30 24-38 30H38C30 24 26 18 25 2C24-16 17-30 0-30Z" fill="#d4a82a"/>
     <path d="M-36 27H36V33H-36Z" fill="#9a7b17"/>
     <path d="M-24 6H24" stroke="#9a7b17" stroke-width="3"/>
     <circle cy="38" r="6" fill="#8a6a12"/>`,
    size,
  );
  bell.style.transformOrigin = "50% 0";
  bell.style.left = `${from.x - size / 2}px`;
  bell.style.top = `${top}px`;
  bell.animate({ transform: ["translateY(-140px)", "translateY(0)"] }, { duration: 260, easing: EASE, fill: "both" });
  const swing = bell.animate(
    { rotate: ["0deg", "26deg", "-20deg", "14deg", "-9deg", "5deg", "0deg"] },
    { duration: 1100, delay: 220, easing: "ease-in-out", fill: "both" },
  );
  // Three rings, one at each of the first swings.
  for (const delay of [300, 620, 900]) {
    const ring = svg(space, `<circle r="20" fill="none" stroke="#d4a82a" stroke-width="2"/>`, 80);
    ring.style.left = `${mouth.x - 40}px`;
    ring.style.top = `${mouth.y - 40}px`;
    ring.animate(
      { transform: ["scale(.4)", "scale(5)"], opacity: [0.8, 0] },
      { duration: 900, delay, easing: "ease-out", fill: "both" },
    );
  }
  await new Promise((resolve) => setTimeout(resolve, 280));
  await turn(update, (root) => {
    root.animate(
      { clipPath: [circle(mouth, 0), circle(mouth, farthest(mouth) * 0.35), circle(mouth, farthest(mouth))] },
      { duration: 1000, easing: "cubic-bezier(.3,.7,.4,1)", fill: "backwards", pseudoElement: NEW },
    );
  });
  await swing.finished.catch(() => {});
  await bell.animate({ opacity: [1, 0], transform: ["none", "translateY(-30px)"] }, { duration: 260 }).finished;
  space.remove();
}

// बत्ती गयो: load-shedding. The lights flicker and go out, and come back in the other theme.
async function batti(update: () => void) {
  const space = layer();
  const words = document.createElement("p");
  words.className = "fun-words";
  words.lang = "ne";
  words.textContent = "बत्ती गयो";
  space.append(words);
  const duration = 1500;
  await turn(update, (root) => {
    root.animate(
      {
        filter: ["brightness(1)", "brightness(.2)", "brightness(.95)", "brightness(.1)", "brightness(0)"],
        offset: [0, 0.08, 0.14, 0.24, 0.32],
      },
      { duration, fill: "forwards", pseudoElement: OLD },
    );
    root.animate(
      { opacity: [0, 0, 1, 0.25, 1], offset: [0, 0.66, 0.72, 0.77, 0.86] },
      { duration, fill: "both", pseudoElement: NEW },
    );
    words.animate({ opacity: [0, 0, 1, 1, 0], offset: [0, 0.3, 0.38, 0.58, 0.66] }, { duration, fill: "both" });
  });
  space.remove();
}

// चङ्गा: a Dashain kite in the flag's colours flies across the sky, and the new theme follows it.
async function changa(update: () => void) {
  const { w, h } = viewport();
  const space = layer();
  const size = 96;
  const kite = svg(
    space,
    `<path d="M0-44L30 0L0 44L-30 0Z" fill="#dc143c" stroke="#003893" stroke-width="4" stroke-linejoin="round"/>
     <path d="M0-44V44M-30 0H30" stroke="#003893" stroke-width="1.5" opacity=".5"/>
     <path d="M0 44C-6 58 8 66 0 80C-6 92 6 98 2 110" fill="none" stroke="#003893" stroke-width="2"/>
     <path d="M-6 62L0 58L6 62L0 66Z M-5 86L1 82L7 86L1 90Z" fill="#dc143c"/>`,
    size,
  );
  // A straight line from the bottom left to the top right, with a little wind in it.
  const start = { x: -size, y: h + size };
  const end = { x: w + size, y: -size };
  const frames = Array.from({ length: 11 }, (_, i) => {
    const t = i / 10;
    const sway = Math.sin(t * Math.PI * 3) * 22;
    const p = { x: start.x + (end.x - start.x) * t + sway, y: start.y + (end.y - start.y) * t + sway * 0.5 };
    return {
      transform: at({ x: p.x - size / 2, y: p.y - size / 2 }, `rotate(${(30 + Math.sin(t * 9) * 12).toFixed(0)}deg)`),
    };
  });
  const duration = 1300;
  const flight = kite.animate(frames, { duration, easing: "linear", fill: "both" });
  // The new theme is everything behind the kite: a half-plane whose edge crosses the kite's line.
  const along = { x: end.x - start.x, y: end.y - start.y };
  const length = Math.hypot(along.x, along.y);
  const d = { x: along.x / length, y: along.y / length };
  const n = { x: -d.y, y: d.x };
  const far = Math.hypot(w, h) * 2;
  const behind = (k: Point) => {
    const points = [
      { x: k.x + n.x * far, y: k.y + n.y * far },
      { x: k.x - n.x * far, y: k.y - n.y * far },
      { x: k.x - n.x * far - d.x * far, y: k.y - n.y * far - d.y * far },
      { x: k.x + n.x * far - d.x * far, y: k.y + n.y * far - d.y * far },
    ];
    return `polygon(${points.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(", ")})`;
  };
  await turn(update, (root) => {
    root.animate({ clipPath: [behind(start), behind(end)] }, { duration, easing: "linear", pseudoElement: NEW });
  });
  await flight.finished.catch(() => {});
  space.remove();
}

const RUNS: Record<Fun, (update: () => void, options: TransitionOptions) => Promise<void>> = {
  dhunga,
  ghanti,
  batti,
  changa,
};

export function run(name: Fun, update: () => void, options: TransitionOptions): Promise<void> {
  return RUNS[name](update, options);
}
