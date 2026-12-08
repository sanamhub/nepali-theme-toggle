// llms.txt (llmstxt.org): what this site is and where the useful files are, for language models.
import {
  AGENT_PROMPT,
  DESCRIPTION,
  FRAMEWORK_PAGES,
  NPM,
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

Version ${VERSION}, MIT. Package \`nepali-theme-toggle\` on npm. The element is \`<nepali-theme-toggle>\`; React bindings are in \`nepali-theme-toggle/react\`; a React, Tailwind and next-themes version is a shadcn/ui registry item.

To add it to a project, follow the skill: ${SKILL}

A prompt a person can give their coding agent:

> ${AGENT_PROMPT}

## Docs

- [Skill: install and wire it up in any framework](${SKILL})
- [Full reference: API, options, snippets for every framework](${SITE}/llms-full.txt)
- [This page as Markdown](${SITE}/index.md)

## Setup guides

${FRAMEWORK_PAGES.map((page) => `- [${page.heading}](${SITE}/${page.slug}.md): ${page.description}`).join("\n")}

## Code

- [npm package](${NPM})
- [Source on GitHub](${REPO})
- [shadcn/ui registry item](${REGISTRY_ITEM})
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
