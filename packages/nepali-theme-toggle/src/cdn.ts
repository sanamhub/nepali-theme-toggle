// The single-file build for a <script type="module"> tag: registers the element and exposes what a
// page needs in the browser. The server helpers (renderToggle, themeScript) are in the npm modules.
import { defineNepaliThemeToggle } from "./element.js";

export { getThemeController, ThemeController } from "./controller.js";
export { defineNepaliThemeToggle, NepaliThemeToggle } from "./element.js";
export { defineTransition, isTransition, prefersStill, runTransition } from "./transitions.js";

defineNepaliThemeToggle();
