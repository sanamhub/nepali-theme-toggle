// Draws the link preview (public/og.png, 1200 x 630) and the home-screen icon
// (public/apple-touch-icon.png) from the package's own emblems. Run after a design change:
// bun scripts/og.ts. The PNGs are committed, so builds need no fonts or image tools.
//
//   bun scripts/og.ts --github   writes the GitHub social preview instead, the same card at
//                                1280 x 640, to ../assets/social-preview.png
//
// The social preview is uploaded by hand (repository Settings, Social preview): GitHub has no API
// for it. It is not part of the site, so the file is ignored.
import { flagOutline, moon, sun } from "nepali-theme-toggle";
import sharp from "sharp";

const sunGlyph = `<circle r="${sun.disc.r}"/><path d="${sun.rays}"/>`;
const moonGlyph = `<path d="${moon.crescent}"/><circle cy="${moon.disc.cy}" r="${moon.disc.r}"/><path d="${moon.rays}"/>`;
const points = flagOutline.map(([x, y]) => `${x.toFixed(4)},${y.toFixed(4)}`).join(" ");
const font = "'Segoe UI Variable Display', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

// A knob: the crimson disc with an emblem, the size of the toggle's own proportions.
const knob = (cx: number, cy: number, r: number, glyph: string, centreY = 0) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#dc143c"/><g fill="#fff" transform="translate(${cx} ${cy}) scale(${(r * 0.78) / 13}) translate(0 ${-centreY})">${glyph}</g>`;

// A switch track with its knob at one end.
const track = (x: number, y: number, h: number, dark: boolean, stroke: string, fill: string) => {
  const w = h * 1.8333;
  const r = h * 0.375;
  const cx = dark ? x + w - h * 0.0833 - r : x + h * 0.0833 + r;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>${knob(cx, y + h / 2, r, dark ? moonGlyph : sunGlyph, dark ? 28.2 : 0)}`;
};

// The card. The copy keeps its place on the left; the dark side and its two switches stay with the
// right edge, so the card can be drawn at any width.
const card = (w: number, h: number) => {
  const right = w - 1200;
  const down = (h - 630) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="#f3f5fa"/>
  <path d="M${760 + right} 0H${w}V${h}H${600 + right}Z" fill="#060d22"/>
  <g transform="translate(0 ${down})">
  <g transform="translate(72 70) scale(46)"><polygon points="${points}" fill="#dc143c" stroke="#003893" stroke-width=".1"/><g fill="#fff"><g transform="translate(.25 .42) scale(.0125) translate(0 -28.2)">${moonGlyph}</g><g transform="translate(.25 1.005) scale(.0135)">${sunGlyph}</g></g></g>
  <text x="140" y="108" font-family="${font}" font-size="30" font-weight="600" fill="#0a1633">nepali-theme-toggle</text>
  <text font-family="${font}" font-size="74" font-weight="700" fill="#0a1633" letter-spacing="-2">
    <tspan x="72" y="290">The theme toggle</tspan><tspan x="72" y="372">from Nepal's flag</tspan>
  </text>
  <text x="72" y="452" font-family="${font}" font-size="28" fill="#48536f">Sun for light, moon for dark. Any framework.</text>
  <text x="72" y="560" font-family="${font}" font-size="26" font-weight="600" fill="#0a1633">nepali-theme-toggle.sanam.me</text>
  ${track(810 + right, 150, 120, false, "#2c3b63", "#0c1631")}
  ${track(810 + right, 360, 120, true, "#2c3b63", "#0c1631")}
  </g>
</svg>`;
};

if (process.argv.includes("--github")) {
  await sharp(Buffer.from(card(1280, 640)))
    .png({ compressionLevel: 9 })
    .toFile("../assets/social-preview.png");
  console.log("../assets/social-preview.png");
  process.exit(0);
}

await sharp(Buffer.from(card(1200, 630)))
  .png({ compressionLevel: 9 })
  .toFile("public/og.png");

const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <rect width="180" height="180" fill="#f3f5fa"/>
  <g transform="translate(52 22) scale(102)"><polygon points="${points}" fill="#dc143c" stroke="#003893" stroke-width=".1"/>
  <g fill="#fff"><g transform="translate(.25 .42) scale(.0125) translate(0 -28.2)">${moonGlyph}</g><g transform="translate(.25 1.005) scale(.0135)">${sunGlyph}</g></g></g>
</svg>`;
await sharp(Buffer.from(icon)).png({ compressionLevel: 9 }).toFile("public/apple-touch-icon.png");
console.log("public/og.png, public/apple-touch-icon.png");
