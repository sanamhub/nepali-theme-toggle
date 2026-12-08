# Changelog

All notable changes to the `nepali-theme-toggle` package. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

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

[Unreleased]: https://github.com/sanamhub/nepali-theme-toggle/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/sanamhub/nepali-theme-toggle/releases/tag/v1.0.0
