// Everything the page says more than once: the site's facts, the install snippets (the playground
// builds them in the browser, llms.txt and the Markdown copy build the defaults here), the agent
// prompt and the questions. One source, so the page, llms.txt and index.md never disagree.

import { themeScript } from "nepali-theme-toggle";

export const SITE = "https://nepali-theme-toggle.sanam.me";
export const REPO = "https://github.com/sanamhub/nepali-theme-toggle";
export const NPM = "https://www.npmjs.com/package/nepali-theme-toggle";
export const VERSION = "1.1.0";
export const CDN = "https://cdn.jsdelivr.net/npm/nepali-theme-toggle@1/dist/nepali-theme-toggle.js";
export const REGISTRY_ITEM = `${SITE}/r/nepali-theme-toggle.json`;
export const SKILL = `${SITE}/skill.md`;

export const TITLE = "Nepali Theme Toggle: the light and dark switch from Nepal's flag";
export const DESCRIPTION =
  "A theme toggle with the sun and moon of Nepal's flag. One web component for any framework, React and shadcn builds, no flash on load, accessible.";

export const AGENT_PROMPT = `Add Nepali Theme Toggle (${SITE}) to this project. Read ${SKILL} and follow it: install it the way that fits this framework, add the no-flash script to the document head, put the toggle in the site header, and connect it to the dark mode this project already has.`;

export type Framework = "html" | "react" | "shadcn" | "vue" | "svelte" | "angular" | "astro";

export const FRAMEWORKS: ReadonlyArray<{ id: Framework; name: string }> = [
  { id: "html", name: "HTML" },
  { id: "react", name: "React" },
  { id: "shadcn", name: "shadcn/ui" },
  { id: "vue", name: "Vue" },
  { id: "svelte", name: "Svelte" },
  { id: "angular", name: "Angular" },
  { id: "astro", name: "Astro" },
];

export interface Choice {
  variant: "switch" | "button" | "segmented" | "flag";
  size: "sm" | "md" | "lg" | "xl";
  transition: "none" | "fade" | "circle" | "sunrise" | "flag";
  /** The knob colour, when it is not the flag's crimson. */
  colour?: string;
}

export const DEFAULT_CHOICE: Choice = { variant: "switch", size: "md", transition: "circle" };

// Attributes in the order people read them; defaults left out so the snippet stays short.
function attributes(choice: Choice, jsx: boolean): string {
  const parts: string[] = [];
  if (choice.variant !== "switch") parts.push(`variant="${choice.variant}"`);
  if (choice.size !== "md") parts.push(`size="${choice.size}"`);
  if (choice.transition !== "fade") parts.push(`transition="${choice.transition}"`);
  if (choice.colour) {
    parts.push(
      jsx
        ? `style={{ "--ntt-crimson": "${choice.colour}" } as React.CSSProperties}`
        : `style="--ntt-crimson: ${choice.colour}"`,
    );
  }
  return parts.length ? ` ${parts.join(" ")}` : "";
}

/** The install and usage snippet for one framework and one set of choices. */
export function snippet(framework: Framework, choice: Choice): { install?: string; code: string; lang: string } {
  const html = attributes(choice, false);
  const jsx = attributes(choice, true);
  const head = `<script>${themeScript()}</script>`;
  switch (framework) {
    case "html":
      return {
        lang: "html",
        code: `<!-- In <head>, before your stylesheets: the page opens in the right theme -->
${head}
<script type="module" src="${CDN}"></script>

<!-- Where the toggle goes -->
<nepali-theme-toggle${html}></nepali-theme-toggle>`,
      };
    case "react":
      return {
        install: "npm i nepali-theme-toggle",
        lang: "tsx",
        code: `import { NepaliThemeToggle, ThemeScript } from "nepali-theme-toggle/react";

// In your root layout's <head>, before your stylesheets
<ThemeScript />

// Where the toggle goes
<NepaliThemeToggle${jsx} />`,
      };
    case "shadcn":
      return {
        install: `npx shadcn@latest add ${REGISTRY_ITEM}`,
        lang: "tsx",
        code: `// With next-themes: <ThemeProvider attribute="class"> around your app
import { NepaliThemeToggle } from "@/components/ui/nepali-theme-toggle";

<NepaliThemeToggle${jsx.replace(/ style=\{\{[^}]*\} as React\.CSSProperties\}/, "")} />`,
      };
    case "vue":
      return {
        install: "npm i nepali-theme-toggle",
        lang: "vue",
        code: `// main.ts
import "nepali-theme-toggle/define";

// vite.config.ts: let Vue leave the element to the browser
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag === "nepali-theme-toggle" } } })

<!-- index.html <head> -->
${head}

<!-- Header.vue -->
<nepali-theme-toggle${html} />`,
      };
    case "svelte":
      return {
        install: "npm i nepali-theme-toggle",
        lang: "svelte",
        code: `<!-- src/app.html <head> -->
${head}

<!-- +layout.svelte -->
<script>
  import "nepali-theme-toggle/define";
</script>

<nepali-theme-toggle${html}></nepali-theme-toggle>`,
      };
    case "angular":
      return {
        install: "npm i nepali-theme-toggle",
        lang: "ts",
        code: `// main.ts
import "nepali-theme-toggle/define";

// header.component.ts
@Component({
  selector: "app-header",
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`<nepali-theme-toggle${html}></nepali-theme-toggle>\`,
})

<!-- index.html <head> -->
${head}`,
      };
    case "astro":
      return {
        install: "npm i nepali-theme-toggle",
        lang: "astro",
        code: `---
import { renderToggle, themeScript } from "nepali-theme-toggle";
---
<head>
  <script is:inline set:html={themeScript()} />
</head>

<!-- Drawn on the server, so it is in place before any script runs -->
<Fragment set:html={renderToggle(${JSON.stringify(
          Object.fromEntries(
            Object.entries({
              variant: choice.variant !== "switch" ? choice.variant : undefined,
              size: choice.size !== "md" ? choice.size : undefined,
              transition: choice.transition !== "fade" ? choice.transition : undefined,
            }).filter(([, value]) => value),
          ),
        ).replace(/"(\w+)":/g, "$1: ")})} />

<script>
  import "nepali-theme-toggle/define";
</script>`,
      };
  }
}

export const VARIANTS = [
  {
    id: "switch",
    name: "Switch",
    text: "The original from nepdate.com: a track with a crimson knob that carries the sun across to become the moon.",
  },
  {
    id: "button",
    name: "Button",
    text: "Only the knob, ringed in the flag's blue. For tight headers and mobile bars.",
  },
  {
    id: "segmented",
    name: "Segmented",
    text: "Light, system and dark, for sites that let the visitor follow the device. A radio group with arrow keys.",
  },
  {
    id: "flag",
    name: "Flag",
    text: "The flag itself: the moon lights up at night, the sun by day.",
  },
] as const;

export const TRANSITION_INFO = [
  { id: "fade", name: "Fade", text: "The whole page crossfades. Calm, and the default." },
  { id: "circle", name: "Circle", text: "The new theme opens as a circle from the toggle." },
  { id: "sunrise", name: "Sunrise", text: "Night falls from the top; the sun rises from the bottom." },
  {
    id: "flag",
    name: "Flag",
    text: "The flag sweeps across from its hoist, its two pennants leading the new theme in.",
  },
  { id: "none", name: "None", text: "An instant change, also what reduced motion gets." },
] as const;

export const FEATURES = [
  ["No flash on load", "A 600-byte head script sets the theme before the first paint, and places every knob."],
  ["Follows the device", "Starts from the system setting and follows it until the visitor picks."],
  ["Stays in step", "Every toggle on the page, every open tab, and any other script that sets the theme."],
  ["Your theme's convention", "Sets data-theme, any data attribute, or the dark class Tailwind and shadcn use."],
  ["Accessible", "A real switch or radio group: keyboard, screen readers, forced colours, right to left."],
  ["Reduced motion", "With prefers-reduced-motion the page and the knob change without animation."],
  ["Server rendering", "renderToggle() writes a declarative shadow root, so it is drawn before any JavaScript."],
  ["Small", "No dependencies; 6 KB gzipped for everything, glyphs included."],
] as const;

export const FAQ = [
  {
    q: "How do I add a dark mode toggle to a website?",
    a: "Add the head script so the page opens in the saved theme, load nepali-theme-toggle, and put <nepali-theme-toggle> in your header. Style dark mode with [data-theme=dark] (or the dark class). The toggle stores the choice, follows the system setting, and keeps every tab in step.",
  },
  {
    q: "Does it work with React, Next.js, Vue, Svelte, Angular and Astro?",
    a: "Yes. It is a standard web component, so it works in all of them. React has its own bindings (nepali-theme-toggle/react), and shadcn/ui projects can add a React and Tailwind version with one shadcn command.",
  },
  {
    q: "Will the page flash white before the dark theme loads?",
    a: "No, as long as the head script runs before your stylesheets. It reads the saved choice, sets the theme on <html> and places the knob before the first paint.",
  },
  {
    q: "Why the sun and the moon?",
    a: "They are the two emblems of Nepal's flag. The sun stands for the light theme and the moon for the dark one, both drawn to the construction in Schedule 1 of the Constitution of Nepal.",
  },
  {
    q: "Can I change the colours and the size?",
    a: "Yes. Set --ntt-crimson, --ntt-blue and --ntt-emblem for the colours, size for sm, md, lg or xl, or --ntt-size for any size. Every measure scales with it.",
  },
  {
    q: "Is it free to use?",
    a: "Yes, under the MIT license, for personal, government and commercial sites.",
  },
] as const;
