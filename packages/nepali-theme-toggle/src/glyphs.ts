// The two emblems of the flag of Nepal, drawn to the construction in Schedule 1 of the Constitution
// of Nepal (Article 8(2)). Both are in the flag's own units: the sun is centred on the origin, the
// moon keeps the coordinates it has on the flag, so its view box is offset rather than the paths.

/** The sun: a disc with twelve triangular rays. Shown for the light theme. */
export const sun = {
  viewBox: "-13 -13 26 26",
  disc: { cx: 0, cy: 0, r: 8.143 },
  rays: "M2.108 7.866L0 12.84L-2.108 7.866ZM-2.108 7.866L-6.42 11.12L-5.758 5.758ZM-5.758 5.758L-11.12 6.42L-7.866 2.108ZM-7.866 2.108L-12.84 0L-7.866-2.108ZM-7.866-2.108L-11.12-6.42L-5.758-5.758ZM-5.758-5.758L-6.42-11.12L-2.108-7.866ZM-2.108-7.866L0-12.84L2.108-7.866ZM2.108-7.866L6.42-11.12L5.758-5.758ZM5.758-5.758L11.12-6.42L7.866-2.108ZM7.866-2.108L12.84 0L7.866 2.108ZM7.866 2.108L11.12 6.42L5.758 5.758ZM5.758 5.758L6.42 11.12L2.108 7.866Z",
} as const;

/** The moon: a crescent over a disc with eight visible rays. Shown for the dark theme. */
export const moon = {
  viewBox: "-12.5 15.95 25 25",
  crescent: "M-11.95 23.483A12.84 12.84 0 0 0 11.95 23.483A11.95 11.95 0 0 1-11.95 23.483Z",
  disc: { cx: 0, cy: 29.045, r: 5.561 },
  rays: "M2.128 23.907L1.507 21.47L0 23.484ZM3.932 25.113L4.291 22.623L2.128 23.907ZM5.138 26.917L6.422 24.754L3.932 25.113ZM5.561 29.045L7.575 27.538L5.138 26.917ZM5.138 31.173L7.575 30.552L5.561 29.045ZM3.932 32.977L6.422 33.336L5.138 31.173ZM0 23.484L-1.507 21.47L-2.128 23.907ZM-2.128 23.907L-4.291 22.623L-3.932 25.113ZM-3.932 25.113L-6.422 24.754L-5.138 26.917ZM-5.138 26.917L-7.575 27.538L-5.561 29.045ZM-5.561 29.045L-7.575 30.552L-5.138 31.173ZM-5.138 31.173L-6.422 33.336L-3.932 32.977Z",
} as const;

/**
 * The flag's outline with its base one unit wide, y pointing down, as polygon points. From the
 * constitution's steps: A and B are the base, C the top of the hoist (4/3 above A), E the point on
 * BD at one unit from B, G level with E on the fly side.
 */
export const flagOutline: ReadonlyArray<readonly [number, number]> = [
  [0, 4 / 3], // A
  [1, 4 / 3], // B
  [1 - Math.SQRT1_2, 4 / 3 - Math.SQRT1_2], // E
  [1, 4 / 3 - Math.SQRT1_2], // G
  [0, 0], // C
];

/** The sun as an inline SVG string, filled with `currentColor`. */
export function sunSvg(attributes = ""): string {
  return `<svg viewBox="${sun.viewBox}" aria-hidden="true" focusable="false"${attributes ? ` ${attributes}` : ""}><circle r="${sun.disc.r}"/><path d="${sun.rays}"/></svg>`;
}

/** The moon as an inline SVG string, filled with `currentColor`. */
export function moonSvg(attributes = ""): string {
  return `<svg viewBox="${moon.viewBox}" aria-hidden="true" focusable="false"${attributes ? ` ${attributes}` : ""}><path d="${moon.crescent}"/><circle cy="${moon.disc.cy}" r="${moon.disc.r}"/><path d="${moon.rays}"/></svg>`;
}
