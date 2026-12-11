# ADR-0003: A Flutter package beside the web component

- Status: accepted
- Date: 2026-12-11

## Context

Flutter developers asked for the toggle. A Flutter app cannot use the web component, so the toggle
has to be drawn again in Flutter, and the two must not drift apart: same geometry, same colours,
same stored values, same page turns. The web package keeps the playful page turns (dhunga, ghanti,
batti, changa) on the site only, to stay small; a Flutter app has no site to borrow them from.

## Decision

- A pure Dart package, `nepali_theme_toggle` on pub.dev, in `packages/nepali_theme_toggle_flutter`,
  versioned on its own (`flutter-vX.Y.Z` tags) and published under the sanam.me verified publisher,
  not the NepDate one: it is a different family of libraries.
- The sun, the moon and the flag's outline are generated into `lib/src/glyphs.g.dart` from the web
  package's `src/glyphs.ts` by `tool/glyphs.ts`. CI regenerates it and fails on a difference.
- The toggle depends on `flutter/widgets` only, not Material, so it works in Material, Cupertino
  and `material_ui` apps alike. App-wide colours come from its own `NepaliThemeToggleTheme`, not a
  Material `ThemeExtension`, and apps map the preference to their `ThemeMode` by name.
- The choice is stored with `shared_preferences` under `theme` as `light`, `system` or `dark`, the
  web toggle's values; `load()` runs before `runApp` so the first frame has it.
- Page turns snapshot the app (`RepaintBoundary.toImage`), change the theme, and draw the old
  snapshot over the new theme each frame, minus what the transition has uncovered. All nine turns
  ship in the package, the four playful ones included, since Flutter has no shared site code to
  load them from; they are a few hundred lines and draw nothing until picked. `ThemeTransition` is
  a class apps can extend, the counterpart of `defineTransition`.

## Consequences

- Two implementations of the drawing to keep in step by hand: the measures in `painters.dart`
  follow the web component's `STYLES`, and the playful turns follow the site's `fun.ts`.
- Golden images guard the drawing; they are made on one platform and checked on another, so the
  comparison allows 1% of pixels to differ.
- The snapshot is a frame behind the tap on slow devices, and a platform view in the tree can make
  it fail; then the theme changes without a turn.
- The lowest supported Flutter (3.27) runs in CI beside the latest stable.
