<p align="center">
  <a href="https://nepali-theme-toggle.sanam.me"><img src="https://nepali-theme-toggle.sanam.me/favicon.svg" width="64" alt="Nepal's flag, the nepali-theme-toggle logo"></a>
</p>

<h1 align="center">nepali_theme_toggle</h1>

<p align="center">
  <a href="https://pub.dev/packages/nepali_theme_toggle"><img src="https://img.shields.io/pub/v/nepali_theme_toggle?logo=dart&color=dc143c" alt="nepali_theme_toggle on pub.dev"></a>
  <a href="https://pub.dev/packages/nepali_theme_toggle/score"><img src="https://img.shields.io/pub/dm/nepali_theme_toggle?color=dc143c" alt="pub.dev downloads a month"></a>
  <a href="https://pub.dev/packages/nepali_theme_toggle/score"><img src="https://img.shields.io/pub/points/nepali_theme_toggle?color=003893" alt="pub points"></a>
  <a href="https://github.com/sanamhub/nepali-theme-toggle/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
</p>

A light and dark theme toggle for Flutter with the sun and moon of Nepal's flag, drawn to the
construction in Schedule 1 of the Constitution of Nepal. The Flutter counterpart of the
[nepali-theme-toggle](https://www.npmjs.com/package/nepali-theme-toggle) web component: the same four
shapes, the same colours, and the same page turns, from a circle to a Dashain kite.

<img src="https://raw.githubusercontent.com/sanamhub/nepali-theme-toggle/main/packages/nepali_theme_toggle_flutter/test/goldens/light.png" alt="The four shapes in the light theme: a switch, a round button, a segmented control and the flag" width="400">

- Four shapes: a switch, a round button, light, system and dark in a segmented control, and the flag.
- Remembers the choice with `shared_preferences`, read before the first frame so the app opens in it.
- Nine page turns, drawn over a snapshot of the old theme, and your own.
- `night: ToggleNight.dim` for a deep crimson knob on dark screens.
- Screen readers, keyboard, right-to-left layouts and reduced motion. Works with Material,
  Cupertino or neither: it depends on `flutter/widgets` only.

Site and the web version: **https://nepali-theme-toggle.sanam.me**

```bash
flutter pub add nepali_theme_toggle
```

## Use it

```dart
import 'package:flutter/material.dart';
import 'package:nepali_theme_toggle/nepali_theme_toggle.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final theme = NepaliThemeController(transition: ThemeTransition.circle);
  await theme.load(); // the stored choice, before the first frame
  runApp(ListenableBuilder(
    listenable: theme,
    builder: (context, _) => MaterialApp(
      themeMode: ThemeMode.values.byName(theme.value.name),
      theme: ThemeData(),
      darkTheme: ThemeData(brightness: Brightness.dark),
      // Runs the page turn over the whole app.
      builder: (context, child) => NepaliThemeTransitions(controller: theme, child: child!),
      home: Scaffold(
        appBar: AppBar(actions: [NepaliThemeToggle(controller: theme)]),
      ),
    ),
  ));
}
```

Every toggle that shares the controller moves with it. In a `CupertinoApp`, use
`CupertinoThemeData(brightness: theme.value.brightness)`: null follows the device.

## Shapes

```dart
NepaliThemeToggle(controller: theme)            // switch
NepaliThemeToggle.button(controller: theme)     // round button
NepaliThemeToggle.segmented(controller: theme)  // light, system, dark
NepaliThemeToggle.flag(controller: theme)       // the flag
```

| Argument                                 | What it does                                            | Default                              |
| ---------------------------------------- | ------------------------------------------------------- | ------------------------------------ |
| `size`                                   | the height in logical pixels; everything scales from it | `32`                                 |
| `night`                                  | `ToggleNight.dim`: a deep crimson knob while dark       | `ToggleNight.bright`                 |
| `colors`                                 | `NepaliThemeToggleColors` for this toggle               | from `NepaliThemeToggleTheme`        |
| `label`                                  | the name screen readers give it                         | `Dark theme` (`Theme` for segmented) |
| `lightLabel`, `systemLabel`, `darkLabel` | the segmented control's three choices                   | `Light`, `System`, `Dark`            |
| `focusNode`, `autofocus`                 | keyboard focus                                          | none                                 |

## The controller

| Member                       | What it does                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `NepaliThemeController(...)` | `storageKey` (`'theme'`), `defaultPreference` (`system`), `store`, `transition` (`fade`), `duration`, `curve` |
| `await load()`               | reads the stored choice                                                                                       |
| `value`                      | the `ThemePreference`: `light`, `system` or `dark`                                                            |
| `resolved`                   | the `Brightness` that shows now                                                                               |
| `set(preference, origin:)`   | sets and stores a choice                                                                                      |
| `toggle(origin:)`            | the opposite of what shows, as light or dark                                                                  |

The choice is stored as `light`, `system` or `dark`, the same values the web toggle writes. For
your own storage, pass a `ThemePreferenceStore`; tests can use `MemoryThemeStore`.

## Page turns

Set `transition` on the controller, and wrap the app in `NepaliThemeTransitions`.

| `ThemeTransition` | What happens                                                                |
| ----------------- | --------------------------------------------------------------------------- |
| `none`            | the theme changes at once                                                   |
| `fade`            | the new theme fades in                                                      |
| `circle`          | a circle opens from the toggle                                              |
| `sunrise`         | night falls from the top; the sun rises from the bottom                     |
| `flag`            | the flag sweeps across from its hoist, led by its two pennants              |
| `dhunga`          | ढुङ्गा: a stone thrown from the toggle cracks the corner                      |
| `ghanti`          | घण्टी: a temple bell rings over the toggle; each ring sends the theme on     |
| `batti`           | बत्ती गयो: load-shedding; the lights go out and come back in the other theme |
| `changa`          | चङ्गा: a Dashain kite flies across and the new theme follows it              |

With the platform's reduce-motion setting on, the theme changes at once. To draw your own, extend
`ThemeTransition` and paint each frame:

```dart
class Wipe extends ThemeTransition {
  const Wipe() : super('wipe');

  @override
  Duration get duration => const Duration(milliseconds: 500);

  @override
  void paint(Canvas canvas, ThemeTransitionFrame frame) {
    final edge = frame.size.width * Curves.easeInOut.transform(frame.t);
    frame.drawOld(canvas, except: Path()..addRect(Rect.fromLTWH(0, 0, edge, frame.size.height)));
  }
}
```

## Colours

```dart
NepaliThemeToggleTheme(
  colors: const NepaliThemeToggleColors(crimson: Color(0xFFC8102E)),
  child: app,
)
```

`crimson` (knob and cloth, `#DC143C`), `blue` (rim and border, `#003893`), `emblem` (white),
`crimsonNight` and `emblemNight` (while dark), `track`, `border`, `borderHover` and `ring` (from
the icon colour). A toggle's own `colors` come first, then the nearest theme, then these defaults.

## License

MIT. The flag's construction is from Schedule 1 of the Constitution of Nepal.
