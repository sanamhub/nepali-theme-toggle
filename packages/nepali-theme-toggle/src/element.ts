// <nepali-theme-toggle>: the custom element. It works in any framework, or none: it draws itself in
// a shadow root (or takes over a declarative one from the server), keeps its ARIA state in step
// with the shared ThemeController, and runs the chosen page transition when clicked.
//
//   <nepali-theme-toggle variant="switch" size="md" transition="circle"></nepali-theme-toggle>

import {
  getThemeController,
  isPreference,
  type Preference,
  type ThemeController,
  type ThemeState,
} from "./controller.js";
import { isVariant, markupKey, STYLES, shadowMarkup, type Variant } from "./template.js";
import { isTransition, runTransition, type TransitionName } from "./transitions.js";

export interface ThemeChangeDetail extends ThemeState {}

// One stylesheet object shared by every toggle's shadow root. Adopted stylesheets are not inline
// styles, so a Content-Security-Policy without 'unsafe-inline' for styles does not block them.
let sheet: CSSStyleSheet | null | undefined;
function sharedSheet(): CSSStyleSheet | null {
  if (sheet === undefined) {
    try {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(STYLES);
    } catch {
      sheet = null;
    }
  }
  return sheet;
}

const Base: typeof HTMLElement = typeof HTMLElement === "undefined" ? (class {} as typeof HTMLElement) : HTMLElement;

export class NepaliThemeToggle extends Base {
  static observedAttributes = [
    "variant",
    "transition",
    "storage-key",
    "attribute",
    "default-preference",
    "label",
    "label-light",
    "label-system",
    "label-dark",
  ];

  #controller: ThemeController | null = null;
  #unsubscribe: (() => void) | null = null;
  #rendered = "";
  #shown = "";

  constructor() {
    super();
    // A declarative shadow root from the server is already attached; keep it.
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot?.addEventListener("click", (event) => this.#onClick(event as MouseEvent));
    this.shadowRoot?.addEventListener("keydown", (event) => this.#onKey(event as KeyboardEvent));
  }

  /** The variant drawn: "switch" (default), "button", "segmented" or "flag". */
  get variant(): Variant {
    const value = this.getAttribute("variant");
    return isVariant(value) ? value : "switch";
  }
  set variant(value: Variant) {
    this.setAttribute("variant", value);
  }

  /**
   * The page transition on click: "none", "fade" (default), "circle", "sunrise", "flag", or a name
   * registered with `defineTransition`.
   */
  get transition(): TransitionName {
    const value = this.getAttribute("transition");
    return isTransition(value) ? value : "fade";
  }
  set transition(value: TransitionName) {
    this.setAttribute("transition", value);
  }

  /** The visitor's preference: "light", "dark" or "system". */
  get preference(): Preference {
    return this.#controller?.preference ?? "system";
  }
  /** The theme that shows: "light" or "dark". */
  get theme(): "light" | "dark" {
    return this.#controller?.resolved ?? "light";
  }

  /** Switches the theme with this toggle's transition, as a click would. */
  toggle(): Promise<void> {
    const controller = this.#connect();
    return this.#change(controller.resolved === "dark" ? "light" : "dark");
  }

  /** Sets a preference with this toggle's transition. */
  set(preference: Preference): Promise<void> {
    this.#connect();
    return this.#change(preference);
  }

  connectedCallback() {
    this.#render();
    const controller = this.#connect();
    this.#unsubscribe?.();
    this.#unsubscribe = controller.subscribe((state) => this.#sync(state));
    this.#sync(controller.state);
  }

  disconnectedCallback() {
    this.#unsubscribe?.();
    this.#unsubscribe = null;
    this.#shown = "";
  }

  attributeChangedCallback(name: string, previous: string | null, next: string | null) {
    if (previous === next || !this.isConnected) return;
    if (name === "storage-key" || name === "attribute" || name === "default-preference") {
      this.#controller = null;
      this.#shown = "";
      this.connectedCallback();
      return;
    }
    this.#render();
    if (this.#controller) this.#sync(this.#controller.state);
  }

  #connect(): ThemeController {
    if (!this.#controller) {
      const fallback = this.getAttribute("default-preference");
      this.#controller = getThemeController({
        storageKey: this.getAttribute("storage-key") ?? undefined,
        attribute: this.getAttribute("attribute") ?? undefined,
        defaultPreference: isPreference(fallback) ? fallback : undefined,
      });
    }
    return this.#controller;
  }

  #render() {
    const root = this.shadowRoot;
    if (!root) return;
    const labels = {
      label: this.getAttribute("label") ?? undefined,
      light: this.getAttribute("label-light") ?? undefined,
      system: this.getAttribute("label-system") ?? undefined,
      dark: this.getAttribute("label-dark") ?? undefined,
    };
    const key = markupKey(this.variant, labels);
    if (key === this.#rendered) return;
    this.#rendered = key;
    // A shadow root the server drew for the same variant and labels stays as it is, so nothing
    // redraws and focus is kept.
    if (root.querySelector("[data-ntt]")?.getAttribute("data-ntt") === key) return;
    const shared = sharedSheet();
    if (shared && !root.adoptedStyleSheets.includes(shared))
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, shared];
    root.innerHTML = (shared ? "" : `<style>${STYLES}</style>`) + shadowMarkup(this.variant, labels);
  }

  #sync(state: ThemeState) {
    const root = this.shadowRoot;
    if (!root) return;
    const dark = state.resolved === "dark";
    for (const control of root.querySelectorAll('[role="switch"]')) control.setAttribute("aria-checked", String(dark));
    for (const option of root.querySelectorAll<HTMLElement>('[role="radio"]')) {
      const picked = option.dataset.value === state.preference;
      option.setAttribute("aria-checked", String(picked));
      option.tabIndex = picked ? 0 : -1;
    }
    this.toggleAttribute("data-dark", dark);
    this.dataset.preference = state.preference;
    // Every change reaches every toggle: a click here or on another toggle, another tab, the system
    // setting. The first sync after connecting only draws the state, without an event.
    const shown = `${state.preference} ${state.resolved}`;
    if (this.#shown && shown !== this.#shown) {
      this.dispatchEvent(
        new CustomEvent<ThemeChangeDetail>("themechange", { detail: state, bubbles: true, composed: true }),
      );
    }
    this.#shown = shown;
  }

  #onClick(event: MouseEvent) {
    const target = event.target as Element | null;
    const option = target?.closest<HTMLElement>('[role="radio"]');
    if (option) {
      const value = option.dataset.value;
      if (isPreference(value)) void this.#change(value);
      return;
    }
    if (target?.closest('[role="switch"]')) void this.toggle();
  }

  // The segmented variant is a radio group: arrows move and pick, like native radios.
  #onKey(event: KeyboardEvent) {
    const option = (event.target as Element | null)?.closest<HTMLElement>('[role="radio"]');
    if (!option) return;
    const options = Array.from(this.shadowRoot?.querySelectorAll<HTMLElement>('[role="radio"]') ?? []);
    let index = options.indexOf(option);
    const rtl = getComputedStyle(this).direction === "rtl";
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      option.click();
      return;
    }
    if (event.key === "ArrowRight" || event.key === "ArrowDown") index += rtl && event.key === "ArrowRight" ? -1 : 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") index += rtl && event.key === "ArrowLeft" ? 1 : -1;
    else if (event.key === "Home") index = 0;
    else if (event.key === "End") index = options.length - 1;
    else return;
    event.preventDefault();
    const next = options[(index + options.length) % options.length];
    next?.focus();
    next?.click();
  }

  async #change(preference: Preference) {
    const controller = this.#connect();
    const before = controller.resolved;
    const after = preference === "system" ? null : preference;
    const box = this.getBoundingClientRect();
    const update = () => controller.set(preference);
    // Nothing on the page changes colour (the same theme, or system resolving to the same one):
    // no page transition, just the toggle's own movement.
    if ((after ?? predicted(preference)) === before) return update();
    await runTransition(this.transition, update, {
      origin: { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      to: after ?? predicted(preference),
      ...pageTiming(this),
      lift: this,
    });
  }
}

/**
 * The page transition's timing: the `duration` and `easing` attributes, else the inherited
 * `--ntt-page-duration` and `--ntt-page-ease` custom properties, else the transition's own.
 */
export function pageTiming(element: Element): { duration?: number; easing?: string } {
  const style = getComputedStyle(element);
  const duration = milliseconds(element.getAttribute("duration") ?? style.getPropertyValue("--ntt-page-duration"));
  const easing = (element.getAttribute("easing") || style.getPropertyValue("--ntt-page-ease")).trim();
  return { duration, easing: easing || undefined };
}

// "600", "600ms" or "0.6s" as milliseconds; anything else is no value.
function milliseconds(value: string): number | undefined {
  const match = /^\s*(\d+(?:\.\d+)?|\.\d+)(ms|s)?\s*$/.exec(value);
  return match ? Number(match[1]) * (match[2] === "s" ? 1000 : 1) : undefined;
}

function predicted(preference: Preference): "light" | "dark" {
  if (preference !== "system") return preference;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Registers <nepali-theme-toggle> once. Safe to call more than once, and on the server (does nothing). */
export function defineNepaliThemeToggle(tag = "nepali-theme-toggle"): void {
  if (typeof customElements === "undefined" || customElements.get(tag)) return;
  customElements.define(tag, tag === "nepali-theme-toggle" ? NepaliThemeToggle : class extends NepaliThemeToggle {});
}

declare global {
  interface HTMLElementTagNameMap {
    "nepali-theme-toggle": NepaliThemeToggle;
  }
  interface HTMLElementEventMap {
    themechange: CustomEvent<ThemeChangeDetail>;
  }
}
