// Structured data (schema.org JSON-LD). The home page describes the site, its author, the library
// and the questions; each setup guide is a page about the library, placed in the site's breadcrumb.
// The 404 page gets none.

import { DESCRIPTION, FAQ, type FRAMEWORK_PAGES, NPM, REPO, SITE, VERSION } from "./content";

const author = {
  "@type": "Person",
  "@id": `${SITE}/#author`,
  name: "Sanam Pakuwal",
  url: "https://sanam.me",
  sameAs: ["https://github.com/sanamhub", "https://www.npmjs.com/~sanampakuwal"],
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
  operatingSystem: "Any (web browser)",
  softwareVersion: VERSION,
  description: DESCRIPTION,
  url: `${SITE}/`,
  image: `${SITE}/og.png`,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: { "@id": `${SITE}/#author` },
};

const code = {
  "@type": "SoftwareSourceCode",
  "@id": `${SITE}/#code`,
  name: "nepali-theme-toggle",
  description: DESCRIPTION,
  codeRepository: REPO,
  programmingLanguage: ["TypeScript", "JavaScript", "CSS"],
  runtimePlatform: "Web browser",
  license: "https://opensource.org/licenses/MIT",
  version: VERSION,
  author: { "@id": `${SITE}/#author` },
  targetProduct: { "@id": `${SITE}/#app` },
  sameAs: [NPM],
};

export function homeGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      website,
      author,
      code,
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
        about: { "@id": `${SITE}/#code` },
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
      code,
    ],
  };
}
