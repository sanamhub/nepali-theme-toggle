@Tags(['golden'])
library;

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:nepali_theme_toggle/nepali_theme_toggle.dart';

void main() {
  Future<void> sheet(WidgetTester tester, ThemePreference preference, String name) async {
    final theme = NepaliThemeController(store: MemoryThemeStore({'theme': preference.name}));
    await theme.load();
    final dark = preference == ThemePreference.dark;
    Widget row(TextDirection direction, ToggleNight night) => Directionality(
          textDirection: direction,
          child: Padding(
            padding: const EdgeInsets.all(8),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              spacing: 16,
              children: [
                NepaliThemeToggle(controller: theme, night: night, size: 48),
                NepaliThemeToggle.button(controller: theme, night: night, size: 48),
                NepaliThemeToggle.segmented(controller: theme, night: night, size: 48),
                NepaliThemeToggle.flag(controller: theme, size: 64),
              ],
            ),
          ),
        );
    await tester.pumpWidget(
      MediaQuery(
        data: const MediaQueryData(),
        child: Directionality(
          textDirection: TextDirection.ltr,
          child: IconTheme(
            data: IconThemeData(color: dark ? const Color(0xFFE8ECF5) : const Color(0xFF0A1633)),
            child: ColoredBox(
              color: dark ? const Color(0xFF060D22) : const Color(0xFFF3F5FA),
              child: Center(
                child: RepaintBoundary(
                  key: const Key('sheet'),
                  child: ColoredBox(
                    color: dark ? const Color(0xFF060D22) : const Color(0xFFF3F5FA),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        row(TextDirection.ltr, ToggleNight.bright),
                        row(TextDirection.ltr, ToggleNight.dim),
                        row(TextDirection.rtl, ToggleNight.bright),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
    await expectLater(find.byKey(const Key('sheet')), matchesGoldenFile('goldens/$name.png'));
  }

  testWidgets('light', (tester) => sheet(tester, ThemePreference.light, 'light'));
  testWidgets('dark', (tester) => sheet(tester, ThemePreference.dark, 'dark'));
  testWidgets('system on a light device', (tester) => sheet(tester, ThemePreference.system, 'system'));
}
