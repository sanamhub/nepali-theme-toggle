// nepali-theme-toggle: a light and dark theme toggle drawn from the sun and moon of Nepal's flag.
// Importing this module registers nothing; import "nepali-theme-toggle/define" (or call
// defineNepaliThemeToggle) to use the <nepali-theme-toggle> element.

export {
  getThemeController,
  isPreference,
  type Preference,
  type Theme,
  ThemeController,
  type ThemeOptions,
  type ThemeState,
} from "./controller.js";
export { defineNepaliThemeToggle, NepaliThemeToggle, type ThemeChangeDetail } from "./element.js";
export { flagOutline, moon, moonSvg, sun, sunSvg } from "./glyphs.js";
export { themeScript, themeScriptTag } from "./script.js";
export {
  isVariant,
  type Labels,
  markupKey,
  type RenderOptions,
  renderToggle,
  SIZES,
  type Size,
  shadowHtml,
  shadowMarkup,
  STYLES,
  VARIANTS,
  type Variant,
} from "./template.js";
export {
  type BuiltInTransition,
  DEFAULT_DURATION,
  defineTransition,
  isTransition,
  keyframes,
  prefersStill,
  runTransition,
  TRANSITIONS,
  type TransitionName,
  type TransitionOptions,
  type TransitionRunner,
} from "./transitions.js";
