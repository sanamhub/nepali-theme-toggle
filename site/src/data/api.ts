// The API reference, written once: the home page's API section, the /api/ page and /api.md all
// render these lists, so they never disagree.

/** One entry: its names (each shown as code), what it is, and its default where it has one. */
export interface ApiEntry {
  names: readonly string[];
  text: string;
  default?: string;
}

export const ATTRIBUTES: readonly ApiEntry[] = [
  { names: ["variant"], text: "switch, button, segmented, flag", default: "switch" },
  { names: ["size"], text: "sm, md, lg, xl", default: "md" },
  { names: ["transition"], text: "none, fade, circle, sunrise, flag", default: "fade" },
  { names: ["duration"], text: "the page transition's length in milliseconds", default: "per transition" },
  { names: ["easing"], text: "the page transition's easing, any CSS easing function", default: "per transition" },
  { names: ["night"], text: "dim: a deep crimson knob while the theme is dark", default: "bright" },
  { names: ["attribute"], text: "data-theme, any data-* name, or class", default: "data-theme" },
  { names: ["storage-key"], text: "the localStorage key", default: "theme" },
  { names: ["default-preference"], text: "light, dark, system", default: "system" },
  { names: ["label"], text: "the accessible name", default: "Dark theme" },
  {
    names: ["label-light", "label-system", "label-dark"],
    text: "the segmented choices",
    default: "Light, System, Dark",
  },
];

export const CSS_PROPERTIES: readonly ApiEntry[] = [
  { names: ["--ntt-size"], text: "Any size; overrides size" },
  { names: ["--ntt-crimson"], text: "The knob, default #dc143c" },
  { names: ["--ntt-blue"], text: "The flag's border and the button's ring, #003893" },
  { names: ["--ntt-emblem"], text: "The sun and moon, #fff" },
  {
    names: ["--ntt-crimson-night", "--ntt-emblem-night"],
    text: 'The knob and emblem while dark; with night="dim" #7a1129 and #f3e4e7',
  },
  { names: ["--ntt-track", "--ntt-border"], text: "The track; default from currentColor" },
  { names: ["--ntt-ring"], text: "The focus ring" },
  { names: ["--ntt-duration", "--ntt-ease"], text: "The knob's movement" },
  {
    names: ["--ntt-page-duration", "--ntt-page-ease"],
    text: "The page transition; they inherit, so :root sets every toggle, and the attributes win",
  },
];

export const SCRIPTING: readonly ApiEntry[] = [
  { names: ["::part()"], text: "control, track, knob, sun, moon, option, flag" },
  { names: ["themechange"], text: "Event with detail.preference and detail.resolved" },
  { names: ["toggle()", "set(preference)"], text: "Change the theme with the element's page turn" },
  { names: ["getThemeController()"], text: "The theme without any UI: state, set, toggle, subscribe" },
  { names: ["themeScript()"], text: "The head script's source, for any template" },
  { names: ["renderToggle()"], text: "Server HTML with a declarative shadow root" },
  { names: ["runTransition()"], text: "Runs a page turn around your own theme change" },
];

export const REACT: readonly ApiEntry[] = [
  {
    names: ["<NepaliThemeToggle />"],
    text: "The toggle; takes every attribute above as a camelCase prop (storageKey, defaultPreference)",
  },
  {
    names: ["<ThemeScript />"],
    text: "The head script, for the root layout's <head>; takes the same options and a nonce",
  },
  {
    names: ["useTheme()"],
    text: "preference, theme (the resolved one), setTheme() and toggleTheme(), in any component",
  },
];

export const FLUTTER: readonly ApiEntry[] = [
  {
    names: ["NepaliThemeController"],
    text: "The theme: load(), value (light, system, dark), resolved, set(), toggle(); transition, duration and curve for the page turn",
  },
  {
    names: ["NepaliThemeToggle", ".button", ".segmented", ".flag"],
    text: "The four shapes; size in logical pixels, night, colors, label",
  },
  { names: ["NepaliThemeTransitions"], text: "Runs the page turn over the app, in MaterialApp.builder" },
  {
    names: ["ThemeTransition"],
    text: "none, fade, circle, sunrise, flag, dhunga, ghanti, batti, changa, or a subclass of your own",
  },
  { names: ["NepaliThemeToggleTheme", "NepaliThemeToggleColors"], text: "Colours for every toggle below it" },
  { names: ["ThemePreferenceStore"], text: "Where the choice is kept; shared_preferences by default" },
];

const code = (names: readonly string[]) => names.map((name) => `\`${name}\``).join(", ");
const list = (entries: readonly ApiEntry[]) =>
  entries.map((entry) => `- ${code(entry.names)}: ${entry.text}`).join("\n");

/** The whole reference as Markdown, for /api.md and the home page's Markdown copy. */
export function apiMarkdown(level: 2 | 3 = 2): string {
  const h = "#".repeat(level);
  return `${h} Attributes

On \`<nepali-theme-toggle>\`. The React component takes the same, in camelCase.

| Attribute | Values | Default |
| --- | --- | --- |
${ATTRIBUTES.map((entry) => `| ${code(entry.names)} | ${entry.text} | ${entry.default ?? ""} |`).join("\n")}

${h} CSS custom properties

${list(CSS_PROPERTIES)}

${h} Parts, events and JavaScript

${list(SCRIPTING)}

${h} React (nepali-theme-toggle/react)

${list(REACT)}

${h} Flutter (nepali_theme_toggle on pub.dev)

${list(FLUTTER)}`;
}
