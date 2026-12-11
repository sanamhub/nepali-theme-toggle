# Changelog

All notable changes to the `nepali-theme-toggle` package. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.2.0] - 2026-12-11

### Added

- `night="dim"`: a deep crimson knob and a softer emblem while the theme is dark, for dark pages
  where the bright crimson stands out too much. The colours stay the flag's, the `flag` variant is
  unchanged, and a page that opens dark draws them from the first paint. On the element, in
  `renderToggle({ night })`, the React prop and the shadcn/ui registry item.
- `--ntt-crimson-night` and `--ntt-emblem-night`: the knob and emblem while dark, `#7a1129` and
  `#f3e4e7` with `night="dim"`, else the day colours.

## [1.1.1] - 2026-12-09

### Fixed

- `renderToggle({ easing })`: the server-rendered toggle takes the page transition's easing, like
  the `easing` attribute and React prop added in 1.1.0.

## [1.1.0] - 2026-12-08

### Added

- `defineTransition(name, run)`: page transitions of your own, usable in the `transition`
  attribute and in `runTransition`.
- `ThemeController.destroy()`, which removes its listeners and observer.
- `renderToggle({ nonce })`, for the `<style>` in a server-rendered toggle under a strict CSP.
- `shadowMarkup` and `markupKey`, the shadow root's markup without styles and its identity.
- The page transition's timing from CSS: `--ntt-page-duration` and `--ntt-page-ease` inherit, so
  one rule sets every toggle. An `easing` attribute, React prop and `runTransition` option join
  `duration`; attributes win over the custom properties.
- `STYLES`, the element's CSS, for a CSP hash of a server-rendered toggle's style.

### Changed

- Larger sizes, in line with common switch sizes and WCAG 2.2 target size: `sm` 24 px, `md` 32 px
  (was 24), `lg` 40 px, `xl` 56 px. The segmented variant is wider, so each option is at least
  24 px across at `sm`.
- The element's and the transitions' styles are adopted stylesheets, so a `style-src` without
  `'unsafe-inline'` no longer blocks them.
- `themechange` fires on every toggle for every change, including changes from another toggle,
  another tab or the system setting.
- `ThemeScript` renders as `text/plain` on the client, so React does not warn about it or run it
  twice.
- The script-tag build exports only the browser API and is 6.0 KB gzipped (was 6.3).

### Fixed

- A server-rendered shadow root was always redrawn when the element upgraded, losing focus.
- A second click during a page transition could leave the first transition's classes behind.
- The theme attribute is put back if another script (such as React resetting `<html>`) removes it.
- The `colorScheme` option is no longer offered on the React toggle, which ignored it.
- `nepali-theme-toggle/cdn` has types, and `jsdelivr` and `unpkg` point at the script-tag build.

## [1.0.0] - 2026-12-08

### Added

- `<nepali-theme-toggle>`, a web component with four variants (`switch`, `button`, `segmented`,
  `flag`), four sizes and five page transitions (`none`, `fade`, `circle`, `sunrise`, `flag`). The
  sun and moon are drawn to Schedule 1 of the Constitution of Nepal.
- `ThemeController` and `getThemeController`: the theme without UI. Stores the preference, follows
  the system setting, other tabs and other scripts, and sets `data-theme`, any `data-*` attribute
  or the `dark` class.
- `themeScript` and `themeScriptTag`: the head script that applies the saved theme before the
  first paint.
- `renderToggle`: server HTML with a declarative shadow root.
- React bindings in `nepali-theme-toggle/react`: `NepaliThemeToggle`, `ThemeScript`, `useTheme`.
- A single-file build for a script tag (`dist/nepali-theme-toggle.js`) and `styles.css`, which
  holds the element's space before it is defined.

[Unreleased]: https://github.com/sanamhub/nepali-theme-toggle/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/sanamhub/nepali-theme-toggle/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/sanamhub/nepali-theme-toggle/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/sanamhub/nepali-theme-toggle/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/sanamhub/nepali-theme-toggle/releases/tag/v1.0.0
