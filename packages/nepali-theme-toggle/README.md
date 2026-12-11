<p align="center">
  <a href="https://nepali-theme-toggle.sanam.me"><img src="https://nepali-theme-toggle.sanam.me/favicon.svg" width="64" alt="Nepal's flag, the nepali-theme-toggle logo"></a>
</p>

<h1 align="center">nepali-theme-toggle</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/nepali-theme-toggle"><img src="https://img.shields.io/npm/v/nepali-theme-toggle?logo=npm&color=dc143c" alt="nepali-theme-toggle on npm"></a>
  <a href="https://www.npmjs.com/package/nepali-theme-toggle"><img src="https://img.shields.io/npm/dm/nepali-theme-toggle?color=dc143c" alt="npm downloads a month"></a>
  <a href="https://bundlejs.com/?q=nepali-theme-toggle"><img src="https://img.shields.io/bundlejs/size/nepali-theme-toggle?color=003893" alt="Minified and gzipped size"></a>
  <a href="https://www.npmjs.com/package/nepali-theme-toggle"><img src="https://img.shields.io/npm/types/nepali-theme-toggle" alt="TypeScript types included"></a>
  <a href="https://github.com/sanamhub/nepali-theme-toggle/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
</p>

<a href="https://nepali-theme-toggle.sanam.me"><img src="https://raw.githubusercontent.com/sanamhub/nepali-theme-toggle/main/.github/assets/variants-light.png" alt="The four shapes: a switch, a round button, a three-way segmented control and the flag itself, each with its attribute"></a>

A light and dark theme toggle with the sun and moon of Nepal's flag, drawn to the construction in
Schedule 1 of the Constitution of Nepal. A web component for any framework, React bindings, a head
script that stops the flash of the wrong theme, and page transitions in a view transition.

Site, playground and every framework's setup: **https://nepali-theme-toggle.sanam.me**

```bash
npm i nepali-theme-toggle
```

## Use it

1. Put the head script in `<head>`, inline, before your stylesheets. It sets the saved theme on
   `<html>` before the first paint. Get it from `themeScript()` (or `ThemeScript` in React).
2. Register the element once: `import "nepali-theme-toggle/define";`
3. Put `<nepali-theme-toggle></nepali-theme-toggle>` where it goes, usually the header.
4. Style dark mode with `[data-theme="dark"]` (or `.dark` with `attribute="class"`).

```html
<nepali-theme-toggle variant="flag" size="lg" transition="circle"></nepali-theme-toggle>
```

### React

```tsx
import { NepaliThemeToggle, ThemeScript, useTheme } from "nepali-theme-toggle/react";

// root layout, in <head>; add suppressHydrationWarning to <html>
<ThemeScript attribute="class" />

// header
<NepaliThemeToggle attribute="class" transition="circle" />

// anywhere
const { theme, preference, setTheme, toggleTheme } = useTheme({ attribute: "class" });
```

### Server rendering

`renderToggle(options)` returns the element's HTML with a declarative shadow root, so it is drawn,
in the right position, before any JavaScript loads. Without it, `nepali-theme-toggle/styles.css`
holds the element's space until it is defined.

### Content-Security-Policy

The element's styles are adopted stylesheets, which a `style-src` without `'unsafe-inline'` allows.
Two things are inline and take a nonce: the head script (`themeScriptTag(options, nonce)`, or
`<ThemeScript nonce>` in React), and the `<style>` in a server-rendered toggle
(`renderToggle({ nonce })`). For a static site, hash them instead: the head script is
`themeScript(options)` and the style's content is the exported `STYLES`.

## Attributes

| Attribute                                   | Values                                                 | Default                              |
| ------------------------------------------- | ------------------------------------------------------ | ------------------------------------ |
| `variant`                                   | `switch`, `button`, `segmented`, `flag`                | `switch`                             |
| `size`                                      | `sm` (24 px), `md` (32 px), `lg` (40 px), `xl` (56 px) | `md`                                 |
| `transition`                                | `none`, `fade`, `circle`, `sunrise`, `flag`, or yours  | `fade`                               |
| `duration`                                  | the page transition's length in milliseconds           | per transition                       |
| `easing`                                    | the page transition's easing, any CSS easing function  | per transition                       |
| `night`                                     | `dim`: a deep crimson knob while the theme is dark     | bright                               |
| `attribute`                                 | `data-theme`, any `data-*` name, or `class`            | `data-theme`                         |
| `storage-key`                               | the localStorage key                                   | `theme`                              |
| `default-preference`                        | `light`, `dark`, `system`                              | `system`                             |
| `label`                                     | the accessible name                                    | `Dark theme` (`Theme` for segmented) |
| `label-light`, `label-system`, `label-dark` | the segmented variant's choices                        | `Light`, `System`, `Dark`            |

Use the same `storage-key` and `attribute` on the head script and on every toggle.

## Styling

| Custom property                | What it sets                         | Default                                            |
| ------------------------------ | ------------------------------------ | -------------------------------------------------- |
| `--ntt-size`                   | any size; overrides `size`           | from `size`                                        |
| `--ntt-crimson`                | the knob, the flag's cloth           | `#dc143c`                                          |
| `--ntt-blue`                   | the flag's border, the button's ring | `#003893`                                          |
| `--ntt-emblem`                 | the sun and the moon                 | `#fff`                                             |
| `--ntt-crimson-night`          | the knob while the theme is dark     | `#7a1129` with `night="dim"`, else `--ntt-crimson` |
| `--ntt-emblem-night`           | the emblem while the theme is dark   | `#f3e4e7` with `night="dim"`, else `--ntt-emblem`  |
| `--ntt-track`, `--ntt-border`  | the track                            | from `currentColor`                                |
| `--ntt-ring`                   | the focus ring                       | `currentColor`                                     |
| `--ntt-duration`, `--ntt-ease` | the knob's movement                  | `450ms`, ease out                                  |
| `--ntt-page-duration`          | the page transition's length         | per transition                                     |
| `--ntt-page-ease`              | the page transition's easing         | per transition                                     |

### Dimmer at night

The crimson knob can stand out on a dark page. `night="dim"` turns it a deep crimson while the theme
is dark, with the moon still pale on red, so it stays the flag's colours. It follows the head script,
so a page that opens dark draws the deep crimson from the first paint. The `flag` variant stays the
flag. Pick your own night colours with `--ntt-crimson-night` and `--ntt-emblem-night`.

```html
<nepali-theme-toggle night="dim"></nepali-theme-toggle>
```

The custom properties inherit, so one rule sets every toggle on the site. The page transition's
attributes win over its custom properties:

```css
:root {
  --ntt-page-duration: 300ms;
  --ntt-page-ease: cubic-bezier(0.4, 0, 0.2, 1);
}
```

The defaults are fade 400 ms, circle 650 ms, sunrise 750 ms and flag 950 ms (`DEFAULT_DURATION`).

Parts for `::part()`: `control`, `track`, `knob`, `sun`, `moon`, `option`, `flag`.

## Events and methods

- `themechange` (bubbles, composed): `detail` is `{ preference, resolved }`. Every toggle fires it on
  every change, whether it came from that toggle, another toggle, another tab or the system setting.
- `element.toggle()`, `element.set("light" | "dark" | "system")`: change the theme with the element's transition.
- `element.theme`, `element.preference`: the current state.

## JavaScript API

```ts
import {
  getThemeController, // the shared theme state per storage key: state, set, toggle, subscribe
  themeScript, // the head script's source for given options
  themeScriptTag, // the same in a <script> tag, with an optional nonce
  renderToggle, // server HTML with a declarative shadow root
  runTransition, // run any update inside one of the page transitions
  defineTransition, // add a transition of your own, for the transition attribute
  sunSvg,
  moonSvg, // the emblems as SVG strings
} from "nepali-theme-toggle";
```

The controller follows the system setting while the preference is `system`, other tabs through the
`storage` event, and any other script that changes the theme attribute on `<html>`. If that
attribute is removed, it puts it back. `controller.destroy()` stops all of that.

### Your own transitions

```ts
import { defineTransition } from "nepali-theme-toggle";

defineTransition("drop", async (update, { origin, duration = 600, easing = "ease-out" }) => {
  const transition = document.startViewTransition(update);
  await transition.ready;
  document.documentElement.animate(
    { clipPath: [`circle(0 at ${origin?.x}px 0)`, `circle(150vmax at ${origin?.x}px 0)`] },
    { duration, easing, pseudoElement: "::view-transition-new(root)" },
  );
  await transition.finished;
});
// <nepali-theme-toggle transition="drop">
```

A transition gets the toggle's `duration` and `easing`, if any, and must call `update` once. It only runs with view transitions and without reduced
motion; otherwise the theme changes at once. The site's playful page turns are written this way.

## Browser support

Browsers from Baseline 2023 on: the element uses `color-mix()`, `:dir()`, adopted stylesheets and,
for server rendering, declarative shadow DOM (Chrome and Edge 120, Safari 17, Firefox 123). Page
transitions need view transitions (Chrome and Edge 111, Safari 18, Firefox 144); elsewhere, and
with reduced motion, the theme changes at once.

## License

MIT
