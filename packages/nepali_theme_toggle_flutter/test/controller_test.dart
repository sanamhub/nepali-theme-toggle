import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:nepali_theme_toggle/nepali_theme_toggle.dart';

class _BrokenStore implements ThemePreferenceStore {
  @override
  Future<String?> read(String key) => Future.error(StateError('no storage'));

  @override
  Future<void> write(String key, String value) => Future.error(StateError('no storage'));
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  tearDown(() => TestWidgetsFlutterBinding.instance.platformDispatcher.clearPlatformBrightnessTestValue());

  void deviceIs(ui.Brightness brightness) =>
      TestWidgetsFlutterBinding.instance.platformDispatcher.platformBrightnessTestValue = brightness;

  test('starts at the default and loads the stored choice', () async {
    final store = MemoryThemeStore({'theme': 'dark'});
    final theme = NepaliThemeController(store: store);
    expect(theme.value, ThemePreference.system);
    await theme.load();
    expect(theme.value, ThemePreference.dark);
  });

  test('keeps the default for a missing or unknown value', () async {
    final theme = NepaliThemeController(store: MemoryThemeStore({'theme': 'sepia'}));
    await theme.load();
    expect(theme.value, ThemePreference.system);

    final light = NepaliThemeController(store: MemoryThemeStore(), defaultPreference: ThemePreference.light);
    await light.load();
    expect(light.value, ThemePreference.light);
  });

  test('stores under its own key, as the web toggle writes it', () async {
    final store = MemoryThemeStore();
    final theme = NepaliThemeController(store: store, storageKey: 'app-theme');
    await theme.set(ThemePreference.dark);
    expect(store.values, {'app-theme': 'dark'});
    await theme.set(ThemePreference.system);
    expect(store.values, {'app-theme': 'system'});
  });

  test('toggle flips what shows, following the device for system', () async {
    final theme = NepaliThemeController(store: MemoryThemeStore());
    deviceIs(ui.Brightness.dark);
    expect(theme.resolved, ui.Brightness.dark);
    await theme.toggle();
    expect(theme.value, ThemePreference.light);
    await theme.toggle();
    expect(theme.value, ThemePreference.dark);
  });

  test('tells listeners once per change', () async {
    final theme = NepaliThemeController(store: MemoryThemeStore());
    var calls = 0;
    theme.addListener(() => calls++);
    await theme.set(ThemePreference.dark);
    await theme.set(ThemePreference.dark);
    expect(calls, 1);
  });

  test('a failing store reports and keeps going', () async {
    final errors = <FlutterErrorDetails>[];
    final previous = FlutterError.onError;
    FlutterError.onError = errors.add;
    addTearDown(() => FlutterError.onError = previous);

    final theme = NepaliThemeController(store: _BrokenStore());
    await theme.load();
    expect(theme.value, ThemePreference.system);
    await theme.set(ThemePreference.dark);
    expect(theme.value, ThemePreference.dark);
    expect(errors, hasLength(2));
  });

  test('preferences map to theme modes by name and to brightness', () {
    expect(ThemePreference.values.map((p) => p.name), ['light', 'system', 'dark']);
    expect(ThemePreference.parse('dark'), ThemePreference.dark);
    expect(ThemePreference.parse(null), isNull);
    expect(ThemePreference.system.brightness, isNull);
    expect(ThemePreference.light.brightness, ui.Brightness.light);
    expect(ThemePreference.system.resolve(ui.Brightness.dark), ui.Brightness.dark);
    expect(ThemePreference.light.resolve(ui.Brightness.dark), ui.Brightness.light);
  });
}
