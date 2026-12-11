"use client";
// React bindings: <NepaliThemeToggle> renders the custom element (registered on the client only, so
// server rendering is safe), useTheme() reads and sets the theme from any component, and
// <ThemeScript> puts the no-flash script in the document head.

import { type CSSProperties, createElement, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getThemeController, type Preference, type ThemeOptions, type ThemeState } from "./controller.js";
import { themeScript } from "./script.js";
import { BOX, SIZE_REM, type Size, type Variant } from "./template.js";
import type { TransitionName } from "./transitions.js";

// The element always writes color-scheme, so that option is not a prop.
export interface NepaliThemeToggleProps extends Omit<ThemeOptions, "colorScheme"> {
  variant?: Variant;
  size?: Size;
  transition?: TransitionName;
  /** Transition length in milliseconds. */
  duration?: number;
  /** Transition easing, any CSS easing function. */
  easing?: string;
  /** "dim" draws the knob in a deep crimson while the theme is dark. */
  night?: "dim";
  /** The switch's accessible name. Default "Dark theme" ("Theme" for the segmented variant). */
  label?: string;
  /** The segmented variant's three choices. */
  labels?: { light?: string; system?: string; dark?: string };
  className?: string;
  style?: CSSProperties;
  id?: string;
  /** Called on every theme change, from this toggle, another toggle, another tab or the system. */
  onThemeChange?: (state: ThemeState) => void;
}

export function NepaliThemeToggle(props: NepaliThemeToggleProps) {
  const { variant = "switch", size, onThemeChange, className, style, id } = props;
  const ref = useRef<HTMLElement>(null);
  const [defined, setDefined] = useState(false);

  useEffect(() => {
    let live = true;
    void import("./define.js")
      .then(() => customElements.whenDefined("nepali-theme-toggle"))
      .then(() => live && setDefined(true));
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element || !onThemeChange) return;
    const listener = (event: Event) => onThemeChange((event as CustomEvent<ThemeState>).detail);
    element.addEventListener("themechange", listener);
    return () => element.removeEventListener("themechange", listener);
  }, [onThemeChange]);

  // Until the element is defined it has no content, so hold its box to keep the layout still.
  const [width, height] = BOX[variant];
  const placeholder: CSSProperties | undefined = defined
    ? undefined
    : {
        display: "inline-block",
        verticalAlign: "middle",
        fontSize: `var(--ntt-size, ${SIZE_REM[size ?? "md"]}rem)`,
        inlineSize: `${width}em`,
        blockSize: `${height}em`,
      };

  return createElement("nepali-theme-toggle", {
    ref,
    id,
    className,
    style: placeholder ? { ...placeholder, ...style } : style,
    variant,
    size,
    transition: props.transition,
    duration: props.duration,
    easing: props.easing,
    night: props.night,
    "storage-key": props.storageKey,
    attribute: props.attribute,
    "default-preference": props.defaultPreference,
    label: props.label,
    "label-light": props.labels?.light,
    "label-system": props.labels?.system,
    "label-dark": props.labels?.dark,
    suppressHydrationWarning: true,
  });
}

const SERVER: ThemeState = { preference: "system", resolved: "light" };
const noop = () => () => {};

/** The current theme and setters. On the server it reports the system preference, resolved light. */
export function useTheme(options: ThemeOptions = {}) {
  const controller = typeof window === "undefined" ? null : getThemeController(options);
  const state = useSyncExternalStore(
    controller ? (listener) => controller.subscribe(listener) : noop,
    () => controller?.state ?? SERVER,
    () => SERVER,
  );
  return {
    preference: state.preference,
    theme: state.resolved,
    setTheme: (preference: Preference) => controller?.set(preference),
    toggleTheme: () => controller?.toggle(),
  };
}

/**
 * The no-flash script. Render it in <head>, before your stylesheets, with the same options as the
 * toggles, and add `suppressHydrationWarning` to <html>. The server sends it as a script, which runs
 * before the first paint; on the client it renders as `text/plain`, so React neither runs it again
 * nor warns about a script tag.
 */
export function ThemeScript(props: ThemeOptions & { nonce?: string }) {
  const { nonce, ...options } = props;
  return createElement("script", {
    nonce,
    type: typeof window === "undefined" ? undefined : "text/plain",
    suppressHydrationWarning: true,
    dangerouslySetInnerHTML: { __html: themeScript(options) },
  });
}
