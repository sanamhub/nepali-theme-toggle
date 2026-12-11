// The page in Markdown, built from the same content as the HTML page.
import { themeScript } from "nepali-theme-toggle";
import { apiMarkdown } from "./api";
import {
  AGENT_PROMPT,
  DEFAULT_CHOICE,
  DESCRIPTION,
  FAQ,
  FEATURES,
  FRAMEWORKS,
  NPM,
  PUB,
  REGISTRY_ITEM,
  REPO,
  SITE,
  SKILL,
  snippet,
  TITLE,
  TRANSITION_INFO,
  VARIANTS,
  VERSION,
} from "./content";

/** The head script's size in bytes, as a page carries it. */
export const headBytes = new TextEncoder().encode(`<script>${themeScript()}</script>`).length;

export function markdownPage(options: { allSnippets?: boolean } = {}): string {
  const frameworks = options.allSnippets ? FRAMEWORKS : FRAMEWORKS.filter((f) => f.id === "html" || f.id === "react");
  const snippets = frameworks
    .map(({ id, name }) => {
      const out = snippet(id, DEFAULT_CHOICE);
      return `### ${name}\n\n${out.install ? `\`\`\`bash\n${out.install}\n\`\`\`\n\n` : ""}\`\`\`${out.lang}\n${out.code}\n\`\`\``;
    })
    .join("\n\n");
  return `# ${TITLE}

${DESCRIPTION}

Version ${VERSION}, MIT. [npm](${NPM}), [pub.dev](${PUB}), [source](${REPO}), [site](${SITE}).

The sun stands for the light theme and the moon for the dark one, both drawn to the construction in Schedule 1 of the Constitution of Nepal.

## Install

${snippets}

## Variants

${VARIANTS.map((v) => `- \`variant="${v.id}"\`, ${v.name}: ${v.text}`).join("\n")}

Sizes: \`sm\` (24 px), \`md\` (32 px, default), \`lg\` (40 px), \`xl\` (56 px), or any size with the \`--ntt-size\` custom property.

## Page transitions

${TRANSITION_INFO.map((t) => `- \`transition="${t.id}"\`, ${t.name}: ${t.text}`).join("\n")}

## What it handles

${FEATURES.map(({ term, text }) => `- **${term}.** ${text.replace("{head}", String(headBytes))}`).join("\n")}

## API

${apiMarkdown(3)}

The default head script:

\`\`\`html
<script>${themeScript()}</script>
\`\`\`

## For AI agents

Give your coding agent this prompt:

> ${AGENT_PROMPT}

- Skill: ${SKILL} (or \`npx skills add sanamhub/nepali-theme-toggle\`)
- shadcn registry item: ${REGISTRY_ITEM}

## Questions

${FAQ.map(({ q, a }) => `### ${q}\n\n${a}`).join("\n\n")}
`;
}
