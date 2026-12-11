// Everything the page says more than once: the site's facts, the install snippets (the playground
// builds them in the browser, llms.txt and the Markdown copy build the defaults here), the agent
// prompt and the questions. One source, so the page, llms.txt and index.md never disagree.

import { themeScript } from "nepali-theme-toggle";

export const SITE = "https://nepali-theme-toggle.sanam.me";
export const REPO = "https://github.com/sanamhub/nepali-theme-toggle";
export const NPM = "https://www.npmjs.com/package/nepali-theme-toggle";
export const PUB = "https://pub.dev/packages/nepali_theme_toggle";
export const VERSION = "1.2.0";
export const RELEASES = `${REPO}/releases/tag/v${VERSION}`;
export const CDN = "https://cdn.jsdelivr.net/npm/nepali-theme-toggle@1/dist/nepali-theme-toggle.js";
/** The hero's install command for each package manager, picked on the page and remembered. */
export const PACKAGE_MANAGERS = [
  { id: "npm", add: "npm i" },
  { id: "pnpm", add: "pnpm add" },
  { id: "yarn", add: "yarn add" },
  { id: "bun", add: "bun add" },
] as const;
export const REGISTRY_ITEM = `${SITE}/r/nepali-theme-toggle.json`;
export const SKILL = `${SITE}/skill.md`;

// Search results show about 60 characters of a title and 155 of a description: the words people
// search for ("dark mode toggle") come first in both.
export const TITLE = "Nepali Theme Toggle: a dark mode toggle from Nepal's flag";
export const DESCRIPTION =
  "A dark mode toggle with the sun and moon of Nepal's flag: one web component for any framework, React, shadcn/ui and Flutter, no flash on load.";

export const AGENT_PROMPT = `Add Nepali Theme Toggle (${SITE}) to this project. Read ${SKILL} and follow it: install it the way that fits this framework, add the no-flash script to the document head, put the toggle in the site header, and connect it to the dark mode this project already has.`;

export type Framework = "html" | "react" | "shadcn" | "vue" | "svelte" | "angular" | "astro" | "flutter";

export const FRAMEWORKS: ReadonlyArray<{ id: Framework; name: string }> = [
  { id: "html", name: "HTML" },
  { id: "react", name: "React" },
  { id: "shadcn", name: "shadcn/ui" },
  { id: "vue", name: "Vue" },
  { id: "svelte", name: "Svelte" },
  { id: "angular", name: "Angular" },
  { id: "astro", name: "Astro" },
  { id: "flutter", name: "Flutter" },
];

/**
 * One setup guide per framework, at /<slug>/. Each answers "how do I add a dark mode toggle to X"
 * in its first paragraph, then gives the code and what is particular to that framework.
 */
export const FRAMEWORK_PAGES: ReadonlyArray<{
  id: Framework;
  slug: string;
  /** The name in the footer's list. */
  short: string;
  /** The page's heading. */
  heading: string;
  /** The document title and the link previews' title. */
  title: string;
  description: string;
  /** The direct answer, first on the page. */
  answer: string;
  notes: readonly string[];
}> = [
  {
    id: "html",
    slug: "html",
    short: "HTML",
    heading: "A dark mode toggle for any website, in plain HTML",
    title: "Dark mode toggle in plain HTML, no build step: Nepali Theme Toggle",
    description:
      "Add a light and dark theme toggle to any HTML page with one script tag: no build step, no flash of the wrong theme, the choice remembered.",
    answer:
      'Paste the head script into <head> before your stylesheets, load the element from jsDelivr with one module script, and put <nepali-theme-toggle> where the toggle goes. Style the dark theme with [data-theme="dark"]. No build step and no framework: the page opens in the saved theme, follows the device until the visitor picks, and remembers the choice.',
    notes: [
      "The head script must be inline and come before your stylesheets, or the page paints in the default theme first and then flips.",
      "Pin the major version in the script URL (nepali-theme-toggle@1) so a future major version never changes your page unannounced.",
      "Use the same storage-key and attribute on every toggle and on the head script, if you change them.",
    ],
  },
  {
    id: "react",
    slug: "react",
    short: "React and Next.js",
    heading: "A dark mode toggle for React and Next.js",
    title: "Dark mode toggle for React and Next.js, no flash on load: Nepali Theme Toggle",
    description:
      "Add a light and dark theme toggle to React or the Next.js App Router: ThemeScript in the head, NepaliThemeToggle in the header, useTheme anywhere.",
    answer:
      "Install nepali-theme-toggle, render <ThemeScript /> inside <head> in your root layout, add suppressHydrationWarning to <html>, and render <NepaliThemeToggle /> in your header. useTheme() gives the theme and its setters in any component. It works with the Next.js App Router and server rendering, with no flash of the wrong theme.",
    notes: [
      'Tailwind\'s dark: variant or shadcn/ui expect a .dark class: pass attribute="class" to both ThemeScript and NepaliThemeToggle.',
      "suppressHydrationWarning on <html> is needed because the head script sets the theme before React hydrates.",
      "With a Content-Security-Policy, pass the request's nonce: <ThemeScript nonce={nonce} />.",
      "Already on next-themes? The shadcn/ui item is built on it, so you keep one theme state.",
    ],
  },
  {
    id: "shadcn",
    slug: "shadcn",
    short: "shadcn/ui",
    heading: "A shadcn/ui theme toggle drawn from Nepal's flag",
    title: "shadcn/ui dark mode toggle with next-themes: Nepali Theme Toggle",
    description:
      "Add the Nepali theme toggle to a shadcn/ui project with one command: a React and Tailwind component on next-themes, copied into your code.",
    answer:
      'Run npx shadcn@latest add with the registry URL below. It copies components/ui/nepali-theme-toggle.tsx and lib/theme-transition.ts into your project and installs next-themes. Wrap the app in next-themes\' ThemeProvider with attribute="class", then render <NepaliThemeToggle /> where your mode toggle was.',
    notes: [
      "The component is yours after it is copied: change its classes like any other shadcn/ui component.",
      "It takes variant, size, transition and label, like the web component.",
      "If the project has a mode-toggle component, replace its use rather than showing two toggles.",
    ],
  },
  {
    id: "vue",
    slug: "vue",
    short: "Vue and Nuxt",
    heading: "A dark mode toggle for Vue and Nuxt",
    title: "Dark mode toggle for Vue 3 and Nuxt: Nepali Theme Toggle",
    description:
      "Use the Nepali theme toggle in Vue 3 or Nuxt: register the custom element once, tell the Vue compiler about it, and add the head script.",
    answer:
      "Install nepali-theme-toggle, import \"nepali-theme-toggle/define\" once on the client, and tell Vue's compiler that nepali-theme-toggle is a custom element (isCustomElement in vite.config, or vue.compilerOptions in nuxt.config). Put the head script in index.html, or in Nuxt's app head, and use <nepali-theme-toggle /> in your header component.",
    notes: [
      "In Nuxt, register the element in a client-only plugin (plugins/theme-toggle.client.ts).",
      "Attributes such as variant and transition are plain strings, so bind them only when they change.",
      "Listen for theme changes with @themechange; the event's detail has preference and resolved.",
    ],
  },
  {
    id: "svelte",
    slug: "svelte",
    short: "Svelte and SvelteKit",
    heading: "A dark mode toggle for Svelte and SvelteKit",
    title: "Dark mode toggle for Svelte 5 and SvelteKit: Nepali Theme Toggle",
    description:
      "Use the Nepali theme toggle in Svelte or SvelteKit: the head script in app.html and the custom element in your layout.",
    answer:
      'Install nepali-theme-toggle, paste the head script into src/app.html inside <head>, import "nepali-theme-toggle/define" in your root +layout.svelte, and put <nepali-theme-toggle></nepali-theme-toggle> in the header. Svelte passes attributes to custom elements as they are, so there is nothing else to configure.',
    notes: [
      "The define import runs in the browser only, which is what a layout's script does after hydration.",
      "Listen for changes with onthemechange on the element.",
    ],
  },
  {
    id: "angular",
    slug: "angular",
    short: "Angular",
    heading: "A dark mode toggle for Angular",
    title: "Dark mode toggle for Angular: Nepali Theme Toggle",
    description:
      "Use the Nepali theme toggle in Angular: register the custom element in main.ts and add CUSTOM_ELEMENTS_SCHEMA to the component that shows it.",
    answer:
      'Install nepali-theme-toggle, import "nepali-theme-toggle/define" in main.ts, add CUSTOM_ELEMENTS_SCHEMA to the schemas of the component that shows the toggle, and use <nepali-theme-toggle></nepali-theme-toggle> in its template. Paste the head script into index.html inside <head> so the page opens in the saved theme.',
    notes: [
      "With server rendering, the element draws itself when it upgrades in the browser; styles.css from the package holds its space until then.",
      "Listen for changes with (themechange) on the element.",
    ],
  },
  {
    id: "astro",
    slug: "astro",
    short: "Astro",
    heading: "A dark mode toggle for Astro",
    title: "Dark mode toggle for Astro, server-rendered: Nepali Theme Toggle",
    description:
      "Add the Nepali theme toggle to an Astro site: the head script with is:inline, the toggle drawn on the server with renderToggle, the element defined in a script.",
    answer:
      'Install nepali-theme-toggle, put <script is:inline set:html={themeScript()} /> in your layout\'s <head>, render the toggle with <Fragment set:html={renderToggle()} /> so it is drawn on the server, and import "nepali-theme-toggle/define" in a <script>. The toggle is in place, in the right position, before any JavaScript loads.',
    notes: [
      "renderToggle writes a declarative shadow root; the element keeps it when it upgrades, so nothing redraws.",
      "This site is built that way. nepdate.com, where the toggle started, is an Astro site too.",
      "With Astro's CSP support, add the hashes of the head script and of the toggle's style, or pass a nonce to renderToggle.",
    ],
  },
  {
    id: "flutter",
    slug: "flutter",
    short: "Flutter",
    heading: "A dark mode toggle for Flutter",
    title: "Dark mode toggle for Flutter, with page turns: Nepali Theme Toggle",
    description:
      "Add a light and dark theme toggle to a Flutter app: the same four shapes and page turns as the web toggle, the choice stored and read before the first frame.",
    answer:
      "Run flutter pub add nepali_theme_toggle. In main(), create a NepaliThemeController and await its load() before runApp, so the app opens in the stored theme. Set MaterialApp's themeMode from the controller, wrap the app in NepaliThemeTransitions in MaterialApp.builder for the page turn, and put NepaliThemeToggle where the toggle goes.",
    notes: [
      "It depends on flutter/widgets only, so it works in a MaterialApp, a CupertinoApp or neither. In a CupertinoApp, use CupertinoThemeData(brightness: theme.value.brightness).",
      "Every toggle that shares one controller moves with it.",
      "The choice is stored with shared_preferences as light, system or dark, the same values the web toggle writes. Pass your own ThemePreferenceStore to keep it elsewhere.",
      "All nine page turns are in the package, including Dhunga, Ghanti, Batti gayo and Changa. With the platform's reduce-motion setting on, the theme changes at once.",
    ],
  },
];

/** The API reference page, /api/. */
export const API_PAGE = {
  heading: "Nepali Theme Toggle API reference",
  title: "Nepali Theme Toggle API reference: attributes, events, React and Flutter",
  description:
    "Every attribute, CSS custom property, event and function of the Nepali Theme Toggle web component, with its React and Flutter APIs.",
  answer:
    "The toggle is the <nepali-theme-toggle> custom element. Configure it with the attributes below (camelCase props in React), style it with CSS custom properties and parts, listen for themechange, and call getThemeController() for the theme without any UI. The Flutter package has the same shapes and options as widgets.",
} as const;

export interface Choice {
  variant: "switch" | "button" | "segmented" | "flag";
  size: "sm" | "md" | "lg" | "xl";
  transition: "none" | "fade" | "circle" | "sunrise" | "flag";
  /** The knob colour, when it is not the flag's crimson. */
  colour?: string;
  /** "dim" for a deep crimson knob while the theme is dark. */
  night?: "dim";
}

export const DEFAULT_CHOICE: Choice = { variant: "switch", size: "md", transition: "circle" };

// Attributes in the order people read them; defaults left out so the snippet stays short.
function attributes(choice: Choice, jsx: boolean): string {
  const parts: string[] = [];
  if (choice.variant !== "switch") parts.push(`variant="${choice.variant}"`);
  if (choice.size !== "md") parts.push(`size="${choice.size}"`);
  if (choice.transition !== "fade") parts.push(`transition="${choice.transition}"`);
  if (choice.night) parts.push(`night="${choice.night}"`);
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
              night: choice.night,
            }).filter(([, value]) => value),
          ),
        ).replace(/"(\w+)":/g, "$1: ")})} />

<script>
  import "nepali-theme-toggle/define";
</script>`,
      };
    case "flutter":
      return { install: "flutter pub add nepali_theme_toggle", lang: "dart", code: flutter(choice) };
  }
}

// Web sizes in rem, as Flutter's logical pixels (the toggle's height).
const FLUTTER_SIZE: Record<Choice["size"], number> = { sm: 24, md: 32, lg: 40, xl: 56 };

function flutter(choice: Choice): string {
  const shape = choice.variant === "switch" ? "" : `.${choice.variant}`;
  const args = ["controller: theme"];
  if (choice.size !== "md") args.push(`size: ${FLUTTER_SIZE[choice.size]}`);
  if (choice.night && choice.variant !== "flag") args.push("night: ToggleNight.dim");
  if (choice.colour) {
    args.push(`colors: const NepaliThemeToggleColors(crimson: Color(0xFF${choice.colour.slice(1).toUpperCase()}))`);
  }
  const controller =
    choice.transition === "fade"
      ? "NepaliThemeController()"
      : `NepaliThemeController(transition: ThemeTransition.${choice.transition})`;
  return `import 'package:nepali_theme_toggle/nepali_theme_toggle.dart';

// In main(), before runApp: the app opens in the stored theme
final theme = ${controller};
await theme.load();

// In MaterialApp, rebuilt by ListenableBuilder(listenable: theme)
themeMode: ThemeMode.values.byName(theme.value.name),
builder: (context, child) => NepaliThemeTransitions(controller: theme, child: child!),

// Where the toggle goes
NepaliThemeToggle${shape}(${args.join(", ")})`;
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

// The site's playful page turns (src/scripts/fun.ts). Not in the package.
export const FUN_INFO = [
  {
    id: "dhunga",
    name: "Dhunga",
    text: "A stone, thrown from the toggle into the corner. It cracks the page and the new theme breaks through. For Harka Sampang, who carries his own.",
  },
  {
    id: "ghanti",
    name: "Ghanti",
    text: "A temple bell drops in over the toggle and rings, and every ring carries the new theme further. For Balen's ghanti.",
  },
  {
    id: "batti",
    name: "Batti gayo",
    text: "Load-shedding, remembered: the lights flicker, go out, and come back in the other theme.",
  },
  {
    id: "changa",
    name: "Changa",
    text: "A Dashain kite in the flag's colours crosses the sky, and the new theme follows its string.",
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

// Each detail: a short line and something to see for the page, the full sentence for Markdown.
// "{head}" is the head script's size in bytes, measured at build time.
export type Proof =
  | { kind: "code"; items: readonly string[] }
  | { kind: "keys"; items: readonly string[] }
  | { kind: "live" }
  | { kind: "figure"; value: string; unit: string };

export const FEATURES: ReadonlyArray<{ term: string; short: string; text: string; proof: Proof }> = [
  {
    term: "No flash on load",
    short: "The theme is set before the first paint.",
    text: "A {head}-byte head script sets the theme before the first paint, and places every knob.",
    proof: { kind: "code", items: ["<head>", "{head} B"] },
  },
  {
    term: "Follows the device",
    short: "Uses the system setting until the visitor picks.",
    text: "Starts from the system setting and follows it until the visitor picks.",
    proof: { kind: "code", items: ["prefers-color-scheme"] },
  },
  {
    term: "Stays in step",
    short: "Every toggle, every tab, any other script. Try one.",
    text: "Every toggle on the page, every open tab, and any other script that sets the theme.",
    proof: { kind: "live" },
  },
  {
    term: "Your convention",
    short: "Sets what your CSS already reads.",
    text: "Sets data-theme, any data attribute, or the dark class Tailwind and shadcn use.",
    proof: { kind: "code", items: ["data-theme", "data-*", ".dark"] },
  },
  {
    term: "Accessible",
    short: "A real switch or radio group, in forced colours and right to left.",
    text: "A real switch or radio group: keyboard, screen readers, forced colours, right to left.",
    proof: { kind: "keys", items: ["Tab", "Space", "←", "→"] },
  },
  {
    term: "Reduced motion",
    short: "Asked for less motion? The theme changes at once.",
    text: "With prefers-reduced-motion the page and the knob change without animation.",
    proof: { kind: "code", items: ["prefers-reduced-motion"] },
  },
  {
    term: "Server rendering",
    short: "Drawn before any JavaScript runs.",
    text: "renderToggle() writes a declarative shadow root, so it is drawn before any JavaScript.",
    proof: { kind: "code", items: ["renderToggle()", "shadowrootmode"] },
  },
  {
    term: "Small",
    short: "Glyphs included, no dependencies.",
    text: "No dependencies; 6 KB gzipped for everything, glyphs included.",
    proof: { kind: "figure", value: "6", unit: "KB gzipped" },
  },
];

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
    q: "Is there a Flutter version?",
    a: "Yes: nepali_theme_toggle on pub.dev, with the same four shapes, colours and page turns, the four from this site included. It stores the choice with the same values as the web toggle.",
  },
  {
    q: "How do I use it with Tailwind CSS dark mode?",
    a: 'Tailwind\'s dark: variant reads a dark class on <html> (darkMode: "class" in Tailwind 3, @custom-variant dark in Tailwind 4). Set attribute="class" on the toggle and on the head script, and every dark: style follows the toggle.',
  },
  {
    q: "How do I stop the dark mode flash in Next.js?",
    a: "Render <ThemeScript /> from nepali-theme-toggle/react inside <head> in the root layout, and add suppressHydrationWarning to <html>. The script sets the theme before the first paint, so the page never shows the wrong theme while React loads.",
  },
  {
    q: "Does it follow the system dark mode setting?",
    a: "Yes. Until the visitor picks, it follows prefers-color-scheme, and it keeps following when the system setting changes. The segmented shape offers light, system and dark, so a visitor can go back to following the device.",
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
    a: 'Yes. Set --ntt-crimson, --ntt-blue and --ntt-emblem for the colours, size for sm, md, lg or xl, or --ntt-size for any size. Every measure scales with it. If the crimson knob is too bright on a dark page, night="dim" turns it a deep crimson while the theme is dark, with the moon still white on red.',
  },
  {
    q: "Is it free to use?",
    a: "Yes, under the MIT license, for personal, government and commercial sites.",
  },
] as const;
