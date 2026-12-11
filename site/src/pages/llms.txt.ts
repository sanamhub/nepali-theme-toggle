// llms.txt (llmstxt.org): what this site is and where the useful files are, for language models.
import {
  AGENT_PROMPT,
  DESCRIPTION,
  FRAMEWORK_PAGES,
  NPM,
  PUB,
  REGISTRY_ITEM,
  REPO,
  SITE,
  SKILL,
  VERSION,
} from "../data/content";

export const GET = () =>
  new Response(
    `# Nepali Theme Toggle

> ${DESCRIPTION}

Version ${VERSION}, MIT. Package \`nepali-theme-toggle\` on npm. The element is \`<nepali-theme-toggle>\`; React bindings are in \`nepali-theme-toggle/react\`; a React, Tailwind and next-themes version is a shadcn/ui registry item. For Flutter apps, the package \`nepali_theme_toggle\` on pub.dev has the same shapes and page turns.

When to use it:

- A website or web app needs a light and dark mode switch, and its dark styles are keyed on \`[data-theme="dark"]\`, another data attribute or a \`.dark\` class (Tailwind, shadcn/ui), or are about to be.
- A React or Next.js app needs a theme toggle that never flashes the wrong theme while the server-rendered page loads.
- A shadcn/ui project wants its mode toggle replaced; it keeps next-themes.
- A Flutter app needs a theme mode switch that remembers the choice and animates the change.
- A site or app for Nepal, or in Nepali, wants the flag's own sun and moon.

Not a fit: designing the dark theme itself. It switches between the light and dark styles a project has; it does not make colour palettes or design tokens.

How to use it: read the project's framework and how its dark mode is styled, then follow the skill, or fetch the matching setup guide below (each is Markdown with the install command and the code). Ask for any page with \`Accept: text/markdown\` to get its Markdown.

To add it to a project, follow the skill: ${SKILL}

A prompt a person can give their coding agent:

> ${AGENT_PROMPT}

## Docs

- [Skill: install and wire it up in any framework](${SKILL})
- [API reference: attributes, custom properties, events, functions, React and Flutter](${SITE}/api.md)
- [Full reference: API, options, snippets for every framework](${SITE}/llms-full.txt)
- [This page as Markdown](${SITE}/index.md)

## Setup guides

${FRAMEWORK_PAGES.map((page) => `- [${page.heading}](${SITE}/${page.slug}.md): ${page.description}`).join("\n")}

## Code

- [npm package](${NPM})
- [Flutter package on pub.dev](${PUB})
- [Source on GitHub](${REPO})
- [shadcn/ui registry item](${REGISTRY_ITEM})
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
