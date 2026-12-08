// Every Devanagari string on the site. The Devanagari font is subset to exactly these characters
// (scripts/subset-devanagari.ts), so a new string here needs that script run again.
export const NE = {
  day: "दिउँसो",
  night: "राति",
  light: "उज्यालो",
  system: "प्रणाली",
  dark: "अँध्यारो",
  name: "नेपाली थिम टगल",
  fromFlag: "नेपालको झण्डाबाट",
  sun: "सूर्य",
  moon: "चन्द्रमा",
  // The playful page turns, and the 404 page.
  dhunga: "ढुङ्गा",
  ghanti: "घण्टी",
  batti: "बत्ती गयो",
  changa: "चङ्गा",
  loadShedding: "यो पेज लोडसेडिङमा छ।",
} as const;
