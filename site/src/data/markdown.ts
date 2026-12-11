// The page in Markdown, built from the same content as the HTML page.
import { themeScript } from "nepali-theme-toggle";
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
  return `# Nepali Theme Toggle: the light and dark switch from Nepal's flag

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

Attributes on \`<nepali-theme-toggle>\` (React props in camelCase):

| Attribute | Values | Default |
|---|---|---|
| variant | switch, button, segmented, flag | switch |
| size | sm, md, lg, xl | md |
| transition | none, fade, circle, sunrise, flag | fade |
| duration | the page transition's length in milliseconds | per transition |
| easing | the page transition's easing, any CSS easing function | per transition |
| night | dim: a deep crimson knob while the theme is dark | bright |
| attribute | data-theme, any data-* name, or class | data-theme |
| storage-key | the localStorage key | theme |
| default-preference | light, dark, system | system |
| label | the accessible name | Dark theme |
| label-light, label-system, label-dark | the segmented choices | Light, System, Dark |

CSS custom properties: \`--ntt-size\`, \`--ntt-crimson\` (#dc143c), \`--ntt-blue\` (#003893), \`--ntt-emblem\` (#fff), \`--ntt-crimson-night\` and \`--ntt-emblem-night\` (the knob and emblem while dark; #7a1129 and #f3e4e7 with night="dim"), \`--ntt-track\`, \`--ntt-border\`, \`--ntt-ring\`, \`--ntt-duration\`, \`--ntt-ease\` (the knob), \`--ntt-page-duration\`, \`--ntt-page-ease\` (the page transition; they inherit, so \`:root\` sets every toggle, and the attributes win).

Parts: control, track, knob, sun, moon, option, flag. Event: \`themechange\` with \`detail.preference\` and \`detail.resolved\`. Methods: \`toggle()\`, \`set(preference)\`.

JavaScript (from \`nepali-theme-toggle\`): \`getThemeController(options)\` (state, set, toggle, subscribe), \`themeScript(options)\` (the head script's source), \`renderToggle(options)\` (server HTML with a declarative shadow root), \`runTransition(name, update, options)\`.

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
