// Structured data (schema.org JSON-LD). The home page describes the site, its author, the library
// and the questions; each setup guide is a page about the library, placed in the site's breadcrumb.
// The 404 page gets none.

import pubspec from "../../../packages/nepali_theme_toggle_flutter/pubspec.yaml?raw";
import {
  API_PAGE,
  DESCRIPTION,
  FAQ,
  FEATURES,
  type FRAMEWORK_PAGES,
  FRAMEWORKS,
  NPM,
  PUB,
  REPO,
  SITE,
  VERSION,
} from "./content";

const FLUTTER_VERSION = /^version: (\S+)$/m.exec(pubspec)?.[1];

const author = {
  "@type": "Person",
  "@id": `${SITE}/#author`,
  name: "Sanam Pakuwal",
  url: "https://sanam.me",
  sameAs: ["https://github.com/sanamhub", "https://www.npmjs.com/~sanampakuwal", "https://pub.dev/publishers/sanam.me"],
  address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
};

const website = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  url: `${SITE}/`,
  name: "Nepali Theme Toggle",
  alternateName: "नेपाली थिम टगल",
  inLanguage: "en",
  publisher: { "@id": `${SITE}/#author` },
};

const app = {
  "@type": "SoftwareApplication",
  "@id": `${SITE}/#app`,
  name: "Nepali Theme Toggle",
  applicationCategory: "DeveloperApplication",
  applicationSubCategory: "Dark mode toggle",
  operatingSystem: "Any web browser; Android, iOS, Windows, macOS, Linux and web through Flutter",
  softwareVersion: VERSION,
  description: DESCRIPTION,
  url: `${SITE}/`,
  image: `${SITE}/og.png`,
  screenshot: `${SITE}/og.png`,
  downloadUrl: NPM,
  installUrl: NPM,
  featureList: FEATURES.map(({ term, short }) => `${term}: ${short}`),
  keywords: [
    "dark mode toggle",
    "theme toggle",
    "theme switcher",
    "light and dark mode",
    "web component",
    ...FRAMEWORKS.map((f) => f.name),
    "Nepal",
  ].join(", "),
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: { "@id": `${SITE}/#author` },
};

const code = {
  "@type": "SoftwareSourceCode",
  "@id": `${SITE}/#code`,
  name: "nepali-theme-toggle",
  description: "The web component, its React bindings and the no-flash head script, on npm.",
  codeRepository: REPO,
  programmingLanguage: ["TypeScript", "JavaScript", "CSS"],
  runtimePlatform: "Web browser",
  license: "https://opensource.org/licenses/MIT",
  version: VERSION,
  author: { "@id": `${SITE}/#author` },
  targetProduct: { "@id": `${SITE}/#app` },
  sameAs: [NPM],
};

const flutterCode = {
  "@type": "SoftwareSourceCode",
  "@id": `${SITE}/#flutter`,
  name: "nepali_theme_toggle",
  description: "The Flutter package: the same toggle, shapes and page turns for Flutter apps.",
  codeRepository: `${REPO}/tree/main/packages/nepali_theme_toggle_flutter`,
  programmingLanguage: "Dart",
  runtimePlatform: "Flutter",
  license: "https://opensource.org/licenses/MIT",
  version: FLUTTER_VERSION,
  author: { "@id": `${SITE}/#author` },
  sameAs: [PUB],
};

export function homeGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      website,
      author,
      code,
      flutterCode,
      app,
      {
        "@type": "FAQPage",
        "@id": `${SITE}/#faq`,
        mainEntity: FAQ.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };
}

export function apiGraph() {
  const url = `${SITE}/api/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        url,
        headline: API_PAGE.heading,
        description: API_PAGE.description,
        inLanguage: "en",
        author: { "@id": `${SITE}/#author` },
        about: [{ "@id": `${SITE}/#code` }, { "@id": `${SITE}/#flutter` }],
        isPartOf: { "@id": `${SITE}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Nepali Theme Toggle", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "API", item: url },
        ],
      },
      website,
      author,
      code,
      flutterCode,
    ],
  };
}

export function guideGraph(page: (typeof FRAMEWORK_PAGES)[number]) {
  const url = `${SITE}/${page.slug}/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        url,
        headline: page.heading,
        description: page.description,
        inLanguage: "en",
        author: { "@id": `${SITE}/#author` },
        about: { "@id": page.id === "flutter" ? `${SITE}/#flutter` : `${SITE}/#code` },
        isPartOf: { "@id": `${SITE}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Nepali Theme Toggle", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: page.short, item: url },
        ],
      },
      website,
      author,
      page.id === "flutter" ? flutterCode : code,
    ],
  };
}
