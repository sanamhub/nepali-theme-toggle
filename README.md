# nepali-theme-toggle

The light and dark theme toggle drawn from Nepal's flag: the sun for light, the moon for dark, both
from the construction in Schedule 1 of the Constitution of Nepal. One web component for any
framework, with React bindings, a shadcn/ui registry item and an agent skill.

**Site, playground and docs: [nepali-theme-toggle.sanam.me](https://nepali-theme-toggle.sanam.me)**

```bash
npm i nepali-theme-toggle
```

```html
<!-- In <head>, before your stylesheets: the page opens in the saved theme, with no flash -->
<script>/* themeScript(), or copy it from the site's playground */</script>
<script type="module" src="https://cdn.jsdelivr.net/npm/nepali-theme-toggle@1/dist/nepali-theme-toggle.js"></script>

<nepali-theme-toggle variant="switch" size="md" transition="circle"></nepali-theme-toggle>
```

Style dark mode with `[data-theme="dark"]`, or set `attribute="class"` for the `.dark` class that
Tailwind and shadcn/ui use.

## What is in this repository

| Path                                                                | What it is                                                                          |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [`packages/nepali-theme-toggle`](packages/nepali-theme-toggle)      | The npm package: the element, the theme controller, the head script, React bindings |
| [`site`](site)                                                      | nepali-theme-toggle.sanam.me (Astro, served by a Cloudflare Worker)                 |
| [`site/registry`](site/registry)                                    | The shadcn/ui registry item (React, Tailwind CSS, next-themes)                      |
| [`skills/nepali-theme-toggle`](skills/nepali-theme-toggle/SKILL.md) | The agent skill: how a coding agent adds the toggle to any project                  |
| [`docs/adr`](docs/adr)                                              | Architecture decisions                                                              |

## Four ways to use it

- **Any framework, or none:** `import "nepali-theme-toggle/define"` and use `<nepali-theme-toggle>`.
- **React:** `NepaliThemeToggle`, `ThemeScript` and `useTheme` from `nepali-theme-toggle/react`.
- **shadcn/ui:** `npx shadcn@latest add https://nepali-theme-toggle.sanam.me/r/nepali-theme-toggle.json`
  copies a React and Tailwind version into your project, on next-themes.
- **Your AI agent:** give it this prompt, or install the skill with `npx skills add sanamhub/nepali-theme-toggle`:

  > Add Nepali Theme Toggle (https://nepali-theme-toggle.sanam.me) to this project. Read
  > https://nepali-theme-toggle.sanam.me/skill.md and follow it: install it the way that fits this
  > framework, add the no-flash script to the document head, put the toggle in the site header, and
  > connect it to the dark mode this project already has.

The package README has the full API: [packages/nepali-theme-toggle/README.md](packages/nepali-theme-toggle/README.md).

## Developing

Bun 1.4 or newer.

```bash
bun install
bun run test        # the package's tests (happy-dom)
bun run lint        # Biome
bun run typecheck   # tsc for the package, astro check for the site
bun run build       # the package, the registry and the site
bun run --cwd site dev
bun run --cwd site lighthouse   # after a build: every category at 100, performance at 95 or more
```

## Licence

MIT. Made in Kathmandu by [Sanam Pakuwal](https://github.com/sanamhub), first for
[nepdate.com](https://nepdate.com).
