<p align="center">
  <a href="https://nepali-theme-toggle.sanam.me"><img src="site/public/favicon.svg" width="72" alt="Nepal's flag, the nepali-theme-toggle logo"></a>
</p>

<h1 align="center">nepali-theme-toggle</h1>

<p align="center">
  The light and dark theme toggle from Nepal's flag: the sun for light, the moon for dark.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/nepali-theme-toggle"><img src="https://img.shields.io/npm/v/nepali-theme-toggle?logo=npm&color=dc143c" alt="nepali-theme-toggle on npm"></a>
  <a href="https://www.npmjs.com/package/nepali-theme-toggle"><img src="https://img.shields.io/npm/dm/nepali-theme-toggle?color=dc143c" alt="npm downloads a month"></a>
  <a href="https://pub.dev/packages/nepali_theme_toggle"><img src="https://img.shields.io/pub/v/nepali_theme_toggle?logo=dart&color=003893" alt="nepali_theme_toggle on pub.dev"></a>
  <a href="https://bundlejs.com/?q=nepali-theme-toggle"><img src="https://img.shields.io/bundlejs/size/nepali-theme-toggle?color=003893" alt="Minified and gzipped size"></a>
  <a href="https://www.npmjs.com/package/nepali-theme-toggle"><img src="https://img.shields.io/npm/types/nepali-theme-toggle" alt="TypeScript types included"></a>
  <a href="https://github.com/sanamhub/nepali-theme-toggle/actions/workflows/ci.yml"><img src="https://github.com/sanamhub/nepali-theme-toggle/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
</p>

<p align="center">
  <a href="https://nepali-theme-toggle.sanam.me"><b>Site</b></a>
  &nbsp;&nbsp;
  <a href="https://nepali-theme-toggle.sanam.me/#playground"><b>Playground</b></a>
  &nbsp;&nbsp;
  <a href="https://nepali-theme-toggle.sanam.me/#api"><b>API</b></a>
  &nbsp;&nbsp;
  <a href="CHANGELOG.md"><b>Changelog</b></a>
</p>

<a href="https://nepali-theme-toggle.sanam.me">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/variants-dark.png">
    <img src=".github/assets/variants-light.png" alt="The four shapes: a switch, a round button, a three-way segmented control and the flag itself, each with its attribute">
  </picture>
</a>

The sun and the moon are drawn to the construction in Schedule 1 of the Constitution of Nepal. One
web component for any framework, with React bindings, a shadcn/ui registry item and an agent skill.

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

| Path                                                                           | What it is                                                                          |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| [`packages/nepali-theme-toggle`](packages/nepali-theme-toggle)                 | The npm package: the element, the theme controller, the head script, React bindings |
| [`packages/nepali_theme_toggle_flutter`](packages/nepali_theme_toggle_flutter) | The Flutter package on pub.dev: the four shapes, the controller, nine page turns    |
| [`site`](site)                                                                 | nepali-theme-toggle.sanam.me (Astro, served by a Cloudflare Worker)                 |
| [`site/registry`](site/registry)                                               | The shadcn/ui registry item (React, Tailwind CSS, next-themes)                      |
| [`skills/nepali-theme-toggle`](skills/nepali-theme-toggle/SKILL.md)            | The agent skill: how a coding agent adds the toggle to any project                  |
| [`docs/adr`](docs/adr)                                                         | Architecture decisions                                                              |

## Five ways to use it

- **Any framework, or none:** `import "nepali-theme-toggle/define"` and use `<nepali-theme-toggle>`.
- **React:** `NepaliThemeToggle`, `ThemeScript` and `useTheme` from `nepali-theme-toggle/react`.
- **shadcn/ui:** `npx shadcn@latest add https://nepali-theme-toggle.sanam.me/r/nepali-theme-toggle.json`
  copies a React and Tailwind version into your project, on next-themes.
- **Flutter:** `flutter pub add nepali_theme_toggle`, then `NepaliThemeToggle(controller: theme)`. See
  [its README](packages/nepali_theme_toggle_flutter/README.md).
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

The Flutter package needs Flutter 3.27 or newer:

```bash
cd packages/nepali_theme_toggle_flutter
flutter test                     # unit, widget and golden tests
flutter analyze
bun tool/glyphs.ts               # after a change to the web package's glyphs
cd example && flutter run -d chrome
```

## License

MIT. Made with love by [Sanam Pakuwal](https://github.com/sanamhub), first for
[nepdate.com](https://nepdate.com).
