---
name: nepali-theme-toggle
description: Add the Nepali theme toggle (a light and dark switch drawn from the sun and moon of Nepal's flag) to a website or web app, in any framework, or to a Flutter app, wired to the project's existing dark mode with no flash on load. Use when asked to add a theme toggle, dark mode switch, or the Nepali or Nepal flag theme switcher.
license: MIT
metadata:
  homepage: "https://nepali-theme-toggle.sanam.me"
  repository: "https://github.com/sanamhub/nepali-theme-toggle"
  version: "1.2.0"
---

# Add the Nepali theme toggle

`nepali-theme-toggle` is a web component (`<nepali-theme-toggle>`) with React bindings and a shadcn/ui
registry item; `nepali_theme_toggle` on pub.dev is the same toggle for Flutter apps. It stores the visitor's choice (light, dark or system), applies it to `<html>`, follows
the device setting, keeps every toggle and tab in step, and animates the page change with a view
transition. Full reference: https://nepali-theme-toggle.sanam.me/llms-full.txt

## 1. Read the project first

Before installing anything, find out:

1. **The framework** (package.json, config files): plain HTML, React, Next.js, Vue or Nuxt, Svelte or
   SvelteKit, Angular, Astro, or another. A `pubspec.yaml` with a Flutter dependency means Flutter:
   follow the Flutter section in step 2 and skip steps 3 and 4.
2. **How dark mode is styled now.** Search the CSS and Tailwind config for `.dark`, `[data-theme`,
   `data-mode`, `prefers-color-scheme` and `darkMode`. This decides the `attribute` option:
   - `.dark` class, Tailwind `darkMode: "class"` or Tailwind v4 `@custom-variant dark (&:where(.dark, .dark *))`: use `attribute="class"`.
   - `[data-theme="dark"]` or no dark mode yet: use the default, `data-theme`.
   - another data attribute, such as `[data-mode="dark"]`: use `attribute="data-mode"`.
3. **An existing theme library or toggle.** next-themes, a custom `useTheme`, a docs theme (Starlight,
   VitePress, Docusaurus), or a hand-written script. Note its localStorage key so the toggle can share it.
4. **Where the header is**, so the toggle goes beside the other header controls.

If the project has no dark styles at all, add the toggle anyway and tell the user that the page needs
`[data-theme="dark"]` styles before the toggle changes anything visible.

## 2. Install

Pick the one that fits. Use the project's package manager (npm, pnpm, yarn, bun).

### Next.js or React with shadcn/ui (components.json present)

```bash
npx shadcn@latest add https://nepali-theme-toggle.sanam.me/r/nepali-theme-toggle.json
```

This adds `components/ui/nepali-theme-toggle.tsx` and `lib/theme-transition.ts`, and installs
`next-themes`. The app must be wrapped in next-themes' provider with the class attribute (shadcn's
usual setup). If it is not:

```tsx
// app/layout.tsx
import { ThemeProvider } from "next-themes";

<html lang="en" suppressHydrationWarning>
  <body>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </ThemeProvider>
  </body>
</html>;
```

Then in the header: `<NepaliThemeToggle />` (props: `variant`, `size`, `transition`, `label`). If the
project already has a mode toggle (often `components/mode-toggle.tsx`), replace its use with this one
rather than showing two.

### React or Next.js without shadcn/ui

```bash
npm i nepali-theme-toggle
```

```tsx
import { NepaliThemeToggle, ThemeScript } from "nepali-theme-toggle/react";

// Root layout, inside <head>, before stylesheets. Pass the same options as the toggle.
<ThemeScript attribute="class" />

// Header
<NepaliThemeToggle attribute="class" transition="circle" />
```

In the Next.js App Router, put `<ThemeScript />` in `app/layout.tsx` inside `<head>` and add
`suppressHydrationWarning` to `<html>`, because the script changes its attributes before React hydrates.
With a strict Content-Security-Policy, pass the nonce: `<ThemeScript nonce={nonce} />`.
`useTheme()` from the same module gives `{ theme, preference, setTheme, toggleTheme }`.

If the project already uses next-themes without shadcn/ui, prefer the shadcn registry item above (it
works without the shadcn CLI too: copy the two files from the registry JSON).

### Vue, Nuxt, Svelte, SvelteKit, Angular, Solid, Lit, plain HTML

```bash
npm i nepali-theme-toggle
```

Register the element once on the client: `import "nepali-theme-toggle/define";` (main.ts, a root
layout's script, or a client plugin in Nuxt). Then use `<nepali-theme-toggle></nepali-theme-toggle>`.

- Vue: in vite.config, `vue({ template: { compilerOptions: { isCustomElement: (tag) => tag === "nepali-theme-toggle" } } })`. Nuxt: `vue.compilerOptions.isCustomElement` in nuxt.config.
- Angular: add `CUSTOM_ELEMENTS_SCHEMA` to the component's `schemas`.
- Plain HTML without a bundler: `<script type="module" src="https://cdn.jsdelivr.net/npm/nepali-theme-toggle@1/dist/nepali-theme-toggle.js"></script>`.

### Astro

```astro
---
import { renderToggle, themeScript } from "nepali-theme-toggle";
---
<head><script is:inline set:html={themeScript()} /></head>
<Fragment set:html={renderToggle({ transition: "circle" })} />
<script>import "nepali-theme-toggle/define";</script>
```

`renderToggle` draws the toggle on the server with a declarative shadow root, so it never shifts.

### Flutter

Run `flutter pub add nepali_theme_toggle`, then:

```dart
import 'package:nepali_theme_toggle/nepali_theme_toggle.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final theme = NepaliThemeController(transition: ThemeTransition.circle);
  await theme.load(); // the stored choice, before the first frame
  runApp(ListenableBuilder(
    listenable: theme,
    builder: (context, _) => MaterialApp(
      themeMode: ThemeMode.values.byName(theme.value.name),
      builder: (context, child) => NepaliThemeTransitions(controller: theme, child: child!),
      home: Scaffold(appBar: AppBar(actions: [NepaliThemeToggle(controller: theme)])),
    ),
  ));
}
```

Keep the app's existing `theme` and `darkTheme`. If the app already stores a theme mode, give the
controller a `ThemePreferenceStore` that reads and writes it instead of keeping two. Shapes are
`NepaliThemeToggle(...)`, `.button`, `.segmented` and `.flag`; `size` is in logical pixels (32 by
default) and `night: ToggleNight.dim` dims the knob. Reference:
https://pub.dev/packages/nepali_theme_toggle

## 3. Add the head script (every setup except shadcn/next-themes)

Without it the page paints in the default theme and then flips. It must run in `<head>` before any
stylesheet, inline (not `defer`, not `type="module"`). Get its source from `themeScript(options)`
in Node, or copy it from https://nepali-theme-toggle.sanam.me (Playground, HTML tab). Use the same
`storageKey` and `attribute` options on the script and on every toggle.

If the project already has a no-flash script from another theme library, keep one of them, not both,
and make the toggle use that library's storage key (`storage-key="..."`).

## 4. Options

| Attribute (React prop)                     | Values                                                                 | Default      |
| ------------------------------------------ | ---------------------------------------------------------------------- | ------------ |
| `variant`                                  | `switch`, `button`, `segmented` (light, system, dark), `flag`          | `switch`     |
| `size`                                     | `sm` 24px, `md` 32px, `lg` 40px, `xl` 56px; any size with `--ntt-size` | `md`         |
| `transition`                               | `none`, `fade`, `circle`, `sunrise`, `flag`                            | `fade`       |
| `attribute`                                | `data-theme`, any `data-*`, or `class`                                 | `data-theme` |
| `storage-key` (`storageKey`)               | localStorage key                                                       | `theme`      |
| `default-preference` (`defaultPreference`) | `light`, `dark`, `system`                                              | `system`     |
| `label`                                    | accessible name                                                        | `Dark theme` |
| `night`                                    | `dim`: deep crimson knob while dark (flag variant unchanged)           | bright       |

Colours: `--ntt-crimson` (knob), `--ntt-blue` (flag border, button ring), `--ntt-emblem` (sun and moon),
`--ntt-crimson-night` and `--ntt-emblem-night` (while dark). Suggest `night="dim"` for sites whose dark
theme is very dark, or when the user finds the red knob too bright at night.
Page transition timing: `duration` (ms) and `easing` attributes, or `--ntt-page-duration` and
`--ntt-page-ease` on `:root` for every toggle.
The track takes its colour from `currentColor`, so it fits light and dark headers without changes.

Pick `switch` for most headers, `button` where space is tight, `segmented` when the site should offer
"system", `flag` for Nepal-themed sites. Pick `circle` or `fade` unless the user asks otherwise.

## 5. Check the result

1. Load the page with dark saved (`localStorage.theme = "dark"`, reload): no white flash, knob already on the moon.
2. Click the toggle: the page changes, the choice survives a reload, a second tab follows.
3. Keyboard: Tab reaches it, Space or Enter toggles; the segmented variant moves with arrow keys.
4. Existing dark styles still apply (the attribute matches what the CSS expects).
5. No console errors, and no hydration warnings in React (add `suppressHydrationWarning` to `<html>` if needed).

Tell the user which variant, size and transition you used and where, and how to change them.
