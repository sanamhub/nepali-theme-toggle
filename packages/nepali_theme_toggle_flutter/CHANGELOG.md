# Changelog

All notable changes to the Flutter package. The web package has its own changelog at the
repository root.

## 1.0.0 - 2026-12-11

### Added

- `NepaliThemeToggle` in four shapes: the switch, `.button`, `.segmented` (light, system and dark)
  and `.flag`, drawn from the same glyphs as the web component.
- `NepaliThemeController`: the stored preference (`shared_preferences`, or your own
  `ThemePreferenceStore`), `load()` before the first frame, `set`, `toggle` and `resolved`.
- `NepaliThemeTransitions` with nine page turns: `none`, `fade`, `circle`, `sunrise`, `flag`,
  `dhunga`, `ghanti`, `batti` and `changa`, and `ThemeTransition` to draw your own.
- `ToggleNight.dim`, `NepaliThemeToggleColors` and `NepaliThemeToggleTheme`.
- Screen reader semantics, keyboard use, right-to-left layouts and reduced motion.
