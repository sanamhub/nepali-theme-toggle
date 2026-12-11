// The theme itself, without any UI: what the user picked (light, dark or system), what that
// resolves to, and where it is stored. Every toggle that shares a controller moves together, and an
// app's MaterialApp (or CupertinoApp) rebuilds from it.

import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'transitions.dart';

/// What the user picked: always light, always dark, or follow the device.
enum ThemePreference {
  light,
  system,
  dark;

  /// The brightness to force, or null to follow the device: for `CupertinoThemeData.brightness`.
  ui.Brightness? get brightness => switch (this) {
        ThemePreference.light => ui.Brightness.light,
        ThemePreference.dark => ui.Brightness.dark,
        ThemePreference.system => null,
      };

  /// The theme that shows for this preference when the device is set to [platform].
  ui.Brightness resolve(ui.Brightness platform) => switch (this) {
        ThemePreference.light => ui.Brightness.light,
        ThemePreference.dark => ui.Brightness.dark,
        ThemePreference.system => platform,
      };

  /// The preference stored as [value], or null when the value is not one of
  /// `"light"`, `"system"` or `"dark"`.
  static ThemePreference? parse(String? value) {
    for (final preference in values) {
      if (preference.name == value) return preference;
    }
    return null;
  }
}

/// Where a [NepaliThemeController] keeps the user's choice between launches.
abstract interface class ThemePreferenceStore {
  /// The stored value for [key], or null when there is none.
  Future<String?> read(String key);

  /// Stores [value] under [key].
  Future<void> write(String key, String value);
}

/// Keeps the choice with `shared_preferences`, on every platform Flutter runs on. On the web that is
/// localStorage, but under the plugin's own key prefix, so it does not share the web toggle's key.
class SharedPreferencesThemeStore implements ThemePreferenceStore {
  SharedPreferencesThemeStore([SharedPreferencesAsync? preferences]) : _preferences = preferences;

  SharedPreferencesAsync? _preferences;
  SharedPreferencesAsync get _store => _preferences ??= SharedPreferencesAsync();

  @override
  Future<String?> read(String key) => _store.getString(key);

  @override
  Future<void> write(String key, String value) => _store.setString(key, value);
}

/// Keeps the choice in memory only, for tests and for apps that store it themselves.
class MemoryThemeStore implements ThemePreferenceStore {
  MemoryThemeStore([Map<String, String>? values]) : values = values ?? {};

  /// The stored values, by key.
  final Map<String, String> values;

  @override
  Future<String?> read(String key) async => values[key];

  @override
  Future<void> write(String key, String value) async => values[key] = value;
}

/// The user's theme preference, stored between launches.
///
/// Create one, `await load()` before `runApp` so the first frame already has the stored theme, and
/// rebuild the app from it:
///
/// ```dart
/// final theme = NepaliThemeController();
/// await theme.load();
/// runApp(ListenableBuilder(
///   listenable: theme,
///   builder: (context, _) => MaterialApp(
///     themeMode: ThemeMode.values.byName(theme.value.name),
///     ...
///   ),
/// ));
/// ```
class NepaliThemeController extends ValueNotifier<ThemePreference> {
  NepaliThemeController({
    this.storageKey = 'theme',
    ThemePreference defaultPreference = ThemePreference.system,
    ThemePreferenceStore? store,
    this.transition = ThemeTransition.fade,
    this.duration,
    this.curve,
  })  : defaultPreference = defaultPreference,
        store = store ?? SharedPreferencesThemeStore(),
        super(defaultPreference);

  /// The key the preference is stored under. Default `"theme"`.
  final String storageKey;

  /// The preference when nothing is stored. Default [ThemePreference.system].
  final ThemePreference defaultPreference;

  /// Where the preference is kept.
  final ThemePreferenceStore store;

  /// How the app turns from one theme to the other, when it is wrapped in [NepaliThemeTransitions].
  ThemeTransition transition;

  /// The transition's length. Default per transition, see [ThemeTransition.duration].
  Duration? duration;

  /// An easing for the built-in fade, circle, sunrise and flag, instead of their own.
  Curve? curve;

  NepaliThemeTransitionsState? _host;

  /// The current preference.
  ThemePreference get preference => value;

  /// The theme that shows now, given the device's own setting.
  ui.Brightness get resolved => value.resolve(_platformBrightness);

  ui.Brightness get _platformBrightness => WidgetsBinding.instance.platformDispatcher.platformBrightness;

  /// Reads the stored preference. Call it before `runApp`, after
  /// `WidgetsFlutterBinding.ensureInitialized()`. A missing or unknown value keeps the default; a
  /// store that fails keeps it too, so a broken store never stops the app.
  Future<void> load() async {
    try {
      value = ThemePreference.parse(await store.read(storageKey)) ?? defaultPreference;
    } catch (error, stack) {
      FlutterError.reportError(
        FlutterErrorDetails(
          exception: error,
          stack: stack,
          library: 'nepali_theme_toggle',
          context: ErrorDescription('while reading the stored theme'),
        ),
      );
    }
  }

  /// Sets and stores [preference]. With a [NepaliThemeTransitions] above the app, the change runs
  /// its transition, from [origin] (global coordinates) for the circle.
  Future<void> set(ThemePreference preference, {Offset? origin}) async {
    if (preference == value) return;
    final from = resolved;
    final to = preference.resolve(_platformBrightness);
    final host = _host;
    if (host != null && from != to) {
      await host.run(() => value = preference, origin: origin, to: to);
    } else {
      value = preference;
    }
    try {
      await store.write(storageKey, preference.name);
    } catch (error, stack) {
      // The choice still holds for this run of the app.
      FlutterError.reportError(
        FlutterErrorDetails(
          exception: error,
          stack: stack,
          library: 'nepali_theme_toggle',
          context: ErrorDescription('while storing the theme'),
        ),
      );
    }
  }

  /// Switches to the opposite of what shows now, as an explicit light or dark.
  Future<void> toggle({Offset? origin}) =>
      set(resolved == ui.Brightness.dark ? ThemePreference.light : ThemePreference.dark, origin: origin);

  /// Called by [NepaliThemeTransitions] when it attaches to or leaves this controller; apps do not
  /// need it.
  // ignore: use_setters_to_change_properties
  void attach(NepaliThemeTransitionsState? host) => _host = host;

  /// The [NepaliThemeTransitions] attached, if any.
  NepaliThemeTransitionsState? get host => _host;
}
