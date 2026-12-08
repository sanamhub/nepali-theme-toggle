// The optional placeholder CSS, written to dist/styles.css at build time. Kept out of the modules
// the element loads, so it costs the browser bundle nothing.
import { BOX, SIZE_REM, SIZES, VARIANTS } from "./template.js";

/**
 * CSS that holds each toggle's space before its script defines the element, so nothing shifts when
 * it does. Optional: with server rendering (`renderToggle`) the toggle is drawn from the start.
 */
export const HOST_CSS = `nepali-theme-toggle:not(:defined){display:inline-block;vertical-align:middle;font-size:var(--ntt-size,${SIZE_REM.md}rem);inline-size:${BOX.switch[0]}em;block-size:${BOX.switch[1]}em}
${SIZES.filter((size) => size !== "md")
  .map((size) => `nepali-theme-toggle[size=${size}]:not(:defined){font-size:var(--ntt-size,${SIZE_REM[size]}rem)}`)
  .join("\n")}
${VARIANTS.filter((variant) => variant !== "switch")
  .map(
    (variant) =>
      `nepali-theme-toggle[variant=${variant}]:not(:defined){inline-size:${BOX[variant][0]}em;block-size:${BOX[variant][1]}em}`,
  )
  .join("\n")}`;
