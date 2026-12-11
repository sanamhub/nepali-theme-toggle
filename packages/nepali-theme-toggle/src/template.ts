// The toggle's shadow DOM as an HTML string: its styles and the markup for each variant. The custom
// element renders it in the browser, and `renderToggle` writes it into a declarative shadow root on
// the server, so the toggle is drawn, and in the right position, before any script runs.
//
// Position comes from two custom properties that the head script and the controller set on <html>:
// --ntt-on (0 light, 1 dark) and --ntt-pick (0 light, 1 system, 2 dark). They inherit into the
// shadow root, so every toggle on the page moves together, with or without JavaScript running yet.

import { flagOutline, moon, moonSvg, sun, sunSvg } from "./glyphs.js";

export type Variant = "switch" | "button" | "segmented" | "flag";
export type Size = "sm" | "md" | "lg" | "xl";

export const VARIANTS: readonly Variant[] = ["switch", "button", "segmented", "flag"];
export const SIZES: readonly Size[] = ["sm", "md", "lg", "xl"];

/** Each size's font size, which every other measure of the toggle scales from. */
// md is 32 px, the height of a Material switch and close to the 31 px iOS switch; sm stays at the
// 24 px minimum target size of WCAG 2.2.
export const SIZE_REM: Record<Size, number> = { sm: 1.5, md: 2, lg: 2.5, xl: 3.5 };

/** Each variant's box in em of its size: width, height. */
export const BOX: Record<Variant, readonly [number, number]> = {
  switch: [1.8333, 1],
  button: [1, 1],
  segmented: [3, 1],
  flag: [0.99, 1.3],
};

/** True for a known variant name. */
export function isVariant(value: unknown): value is Variant {
  return typeof value === "string" && (VARIANTS as readonly string[]).includes(value);
}

export const STYLES = `:host{--_size:var(--ntt-size,2rem);--_crimson:var(--ntt-crimson,#dc143c);--_blue:var(--ntt-blue,#003893);--_emblem:var(--ntt-emblem,#fff);--_crimson-night:var(--ntt-crimson-night,var(--_crimson));--_emblem-night:var(--ntt-emblem-night,var(--_emblem));--_knob:color-mix(in oklab,var(--_crimson),var(--_crimson-night) calc(var(--_on)*100%));--_mark:color-mix(in oklab,var(--_emblem),var(--_emblem-night) calc(var(--_on)*100%));--_on:var(--ntt-on,0);--_pick:var(--ntt-pick,0);--_dur:var(--ntt-duration,450ms);--_ease:var(--ntt-ease,cubic-bezier(.22,1,.36,1));--_dir:1;display:inline-block;vertical-align:middle;font-size:var(--_size);line-height:0;-webkit-tap-highlight-color:transparent}
:host([night=dim]){--_crimson-night:var(--ntt-crimson-night,#7a1129);--_emblem-night:var(--ntt-emblem-night,#f3e4e7)}
:host([size=sm]){--_size:var(--ntt-size,1.5rem)}:host([size=lg]){--_size:var(--ntt-size,2.5rem)}:host([size=xl]){--_size:var(--ntt-size,3.5rem)}
:host(:dir(rtl)){--_dir:-1}:host([hidden]){display:none}
*{box-sizing:border-box}
button{all:unset;box-sizing:border-box;position:relative;display:inline-grid;place-items:center;cursor:pointer;touch-action:manipulation}
button:focus-visible,[role=radio]:focus-visible{outline:max(2px,.08em) solid var(--ntt-ring,currentColor);outline-offset:max(2px,.08em)}
svg{display:block;fill:currentColor}
.sun,.moon{grid-area:1/1;transition:opacity calc(var(--_dur)*.6) ease,transform var(--_dur) var(--_ease)}
.sun{opacity:calc(1 - var(--_on));transform:rotate(calc(var(--_on)*90deg)) scale(calc(1 - var(--_on)*.4))}
.moon{opacity:var(--_on);transform:rotate(calc((1 - var(--_on))*-90deg)) scale(calc(.6 + var(--_on)*.4))}
.track{inline-size:1.8333em;block-size:1em;border-radius:1em;background:var(--ntt-track,color-mix(in srgb,currentColor 8%,transparent));border:max(1px,.0417em) solid var(--ntt-border,color-mix(in srgb,currentColor 22%,transparent));transition:border-color .2s ease}
.track:hover{border-color:var(--ntt-border-hover,color-mix(in srgb,currentColor 45%,transparent))}
.knob{position:absolute;inset-block-start:50%;inset-inline-start:.0833em;display:grid;place-items:center;inline-size:.75em;block-size:.75em;border-radius:50%;background:var(--_knob);color:var(--_mark);box-shadow:0 .03em .1em rgb(0 0 0/.22);transform:translate(calc(var(--_on)*.8333em*var(--_dir)),-50%);transition:transform var(--_dur) var(--_ease),background-color var(--_dur) ease,color var(--_dur) ease}
.knob svg{inline-size:.58em;block-size:.58em}
.disc{inline-size:1em;block-size:1em;border-radius:50%;background:var(--_knob);color:var(--_mark);box-shadow:inset 0 0 0 .07em var(--_blue);transition:transform .2s ease,background-color var(--_dur) ease,color var(--_dur) ease}
.disc:hover{transform:scale(1.06)}.disc:active{transform:scale(.94)}
.disc svg{inline-size:.62em;block-size:.62em}
.group{position:relative;display:inline-flex;align-items:center;inline-size:3em;block-size:1em;padding:.0833em;border-radius:1em;background:var(--ntt-track,color-mix(in srgb,currentColor 8%,transparent));border:max(1px,.0417em) solid var(--ntt-border,color-mix(in srgb,currentColor 22%,transparent))}
.pill{position:absolute;inset-block-start:50%;inset-inline-start:.125em;inline-size:.8333em;block-size:.8333em;margin-block-start:-.4167em;border-radius:50%;background:var(--_knob);box-shadow:0 .03em .1em rgb(0 0 0/.22);transform:translateX(calc(var(--_pick)*.9167em*var(--_dir)));transition:transform var(--_dur) var(--_ease),background-color var(--_dur) ease}
.opt{position:relative;display:grid;place-items:center;flex:1 1 0;block-size:100%;border-radius:50%;cursor:pointer;color:color-mix(in srgb,currentColor 62%,transparent);transition:color .25s ease}
.opt:hover{color:currentColor}.opt[aria-checked=true]{color:var(--_mark)}
.opt svg{inline-size:.48em;block-size:.48em}
.flag{inline-size:.99em;block-size:1.3em;transition:transform .2s ease}
.flag:hover{transform:rotate(-3deg)}.flag:active{transform:scale(.94)}
.flag svg{inline-size:100%;block-size:100%;overflow:visible}
.flag .cloth{fill:var(--_crimson);stroke:var(--_blue);stroke-width:.07;stroke-linejoin:miter}
.flag .e{fill:var(--_emblem);transform-box:fill-box;transform-origin:center;transition:opacity calc(var(--_dur)*.6) ease,transform var(--_dur) var(--_ease)}
.flag .e-moon{opacity:calc(.35 + var(--_on)*.65);transform:rotate(calc((1 - var(--_on))*-25deg)) scale(calc(.82 + var(--_on)*.18))}
.flag .e-sun{opacity:calc(1 - var(--_on)*.65);transform:rotate(calc(var(--_on)*60deg)) scale(calc(1 - var(--_on)*.18))}
@media (forced-colors:active){.knob,.disc,.pill{background:ButtonText;color:ButtonFace;forced-color-adjust:none}.track,.group{border-color:ButtonText}.opt[aria-checked=true]{color:ButtonFace;forced-color-adjust:none}}
@media (prefers-reduced-motion:reduce){*,.sun,.moon,.knob,.pill,.flag .e{transition-duration:0s!important}}`;

const systemSvg = `<svg viewBox="-13 -13 26 26" aria-hidden="true" focusable="false"><path d="M0-11A11 11 0 0 1 0 11Z"/><circle r="9.6" fill="none" stroke="currentColor" stroke-width="2.8"/></svg>`;

function flagSvg(): string {
  const points = flagOutline.map(([x, y]) => `${x.toFixed(4)},${y.toFixed(4)}`).join(" ");
  return `<svg viewBox="-.04 -.04 1.08 1.4133" aria-hidden="true" focusable="false"><polygon class="cloth" points="${points}"/><g class="e e-moon"><g transform="translate(.25 .42) scale(.0125) translate(0 -28.2)"><path d="${moon.crescent}"/><circle cy="${moon.disc.cy}" r="${moon.disc.r}"/><path d="${moon.rays}"/></g></g><g class="e e-sun"><g transform="translate(.25 1.005) scale(.0135)"><circle r="${sun.disc.r}"/><path d="${sun.rays}"/></g></g></svg>`;
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);
}

export interface Labels {
  /** The switch's name, read with its on or off state. Default "Dark theme". */
  label?: string;
  /** The three choices of the segmented variant. */
  light?: string;
  system?: string;
  dark?: string;
}

/**
 * Identifies what a shadow root was drawn for, so the element can keep a server-rendered root
 * instead of redrawing it. Written on the control as `data-ntt`.
 */
export function markupKey(variant: Variant, labels: Labels = {}): string {
  return [variant, labels.label, labels.light, labels.system, labels.dark].map((part) => part ?? "").join("|");
}

/** The shadow root's markup for a variant, without its styles. */
export function shadowMarkup(variant: Variant = "switch", labels: Labels = {}): string {
  const label = escapeHtml(labels.label ?? "Dark theme");
  const key = ` data-ntt="${escapeHtml(markupKey(variant, labels))}"`;
  let body: string;
  switch (variant) {
    case "button":
      body = `<button class="disc" part="control knob"${key} role="switch" aria-checked="false" aria-label="${label}">${sunSvg('class="sun" part="sun"')}${moonSvg('class="moon" part="moon"')}</button>`;
      break;
    case "segmented": {
      const choice = (value: string, name: string, svg: string) =>
        `<span class="opt" part="option option-${value}" role="radio" data-value="${value}" aria-checked="false" tabindex="-1" aria-label="${escapeHtml(name)}">${svg}</span>`;
      body = `<span class="group" part="control track"${key} role="radiogroup" aria-label="${escapeHtml(labels.label ?? "Theme")}"><span class="pill" part="knob"></span>${choice("light", labels.light ?? "Light", sunSvg())}${choice("system", labels.system ?? "System", systemSvg)}${choice("dark", labels.dark ?? "Dark", moonSvg())}</span>`;
      break;
    }
    case "flag":
      body = `<button class="flag" part="control flag"${key} role="switch" aria-checked="false" aria-label="${label}">${flagSvg()}</button>`;
      break;
    default:
      body = `<button class="track" part="control track"${key} role="switch" aria-checked="false" aria-label="${label}"><span class="knob" part="knob">${sunSvg('class="sun" part="sun"')}${moonSvg('class="moon" part="moon"')}</span></button>`;
  }
  return body;
}

/** The shadow root's markup with its styles in a `<style>` element. */
export function shadowHtml(variant: Variant = "switch", labels: Labels = {}, nonce?: string): string {
  const attribute = nonce ? ` nonce="${escapeHtml(nonce)}"` : "";
  return `<style${attribute}>${STYLES}</style>${shadowMarkup(variant, labels)}`;
}

export interface RenderOptions extends Labels {
  variant?: Variant;
  size?: Size;
  transition?: string;
  duration?: number;
  /** The page transition's easing, any CSS easing function. */
  easing?: string;
  /** "dim" draws the knob in a deep crimson while the theme is dark. */
  night?: "dim";
  storageKey?: string;
  attribute?: string;
  defaultPreference?: string;
  /** Extra attributes for the host element, such as a class or an id. */
  attributes?: Record<string, string>;
  /** A CSP nonce for the `<style>` in the declarative shadow root. */
  nonce?: string;
}

/**
 * The whole element as HTML with a declarative shadow root, for server rendering. The browser draws
 * it before the element's script loads; the script then takes over the same shadow root.
 */
export function renderToggle(options: RenderOptions = {}): string {
  const attributes: Record<string, string | undefined> = {
    variant: options.variant,
    size: options.size,
    transition: options.transition,
    duration: options.duration === undefined ? undefined : String(options.duration),
    easing: options.easing,
    night: options.night,
    "storage-key": options.storageKey,
    attribute: options.attribute,
    "default-preference": options.defaultPreference,
    label: options.label,
    "label-light": options.light,
    "label-system": options.system,
    "label-dark": options.dark,
    ...options.attributes,
  };
  const list = Object.entries(attributes)
    .filter((entry): entry is [string, string] => entry[1] !== undefined)
    .map(([name, value]) => ` ${name}="${escapeHtml(value)}"`)
    .join("");
  return `<nepali-theme-toggle${list}><template shadowrootmode="open">${shadowHtml(options.variant, options, options.nonce)}</template></nepali-theme-toggle>`;
}
