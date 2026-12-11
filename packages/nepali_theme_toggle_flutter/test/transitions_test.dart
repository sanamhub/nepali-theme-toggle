import 'dart:ui';

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:nepali_theme_toggle/nepali_theme_toggle.dart';
import 'package:nepali_theme_toggle/src/transitions.dart' show revealedArea;

void main() {
  const screen = Size(400, 300);

  group('revealedArea', () {
    test('the circle grows from its origin to cover the far corner', () {
      const origin = Offset(380, 20);
      expect(revealedArea(ThemeTransition.circle, screen, 0, origin: origin).getBounds().width, 0);
      final full = revealedArea(ThemeTransition.circle, screen, 1, origin: origin);
      expect(full.contains(const Offset(1, 299)), isTrue);
      expect(revealedArea(ThemeTransition.circle, screen, 0.5, origin: origin).contains(const Offset(1, 299)), isFalse);
    });

    test('night falls from the top, the sun rises from the bottom', () {
      final night = revealedArea(ThemeTransition.sunrise, screen, 0.5, to: Brightness.dark);
      expect(night.contains(const Offset(200, 10)), isTrue);
      expect(night.contains(const Offset(200, 290)), isFalse);
      final day = revealedArea(ThemeTransition.sunrise, screen, 0.5, to: Brightness.light);
      expect(day.contains(const Offset(200, 290)), isTrue);
      expect(day.contains(const Offset(200, 10)), isFalse);
    });

    test('the flag sweeps in from the left, led by its pennants', () {
      expect(revealedArea(ThemeTransition.flag, screen, 0).contains(const Offset(1, 150)), isFalse);
      final half = revealedArea(ThemeTransition.flag, screen, 0.5);
      expect(half.contains(const Offset(1, 150)), isTrue);
      expect(half.contains(const Offset(399, 150)), isFalse);
      final done = revealedArea(ThemeTransition.flag, screen, 1);
      for (final point in const [Offset(0.5, 0.5), Offset(399.5, 0.5), Offset(399.5, 299.5), Offset(200, 150)]) {
        expect(done.contains(point), isTrue, reason: '$point');
      }
    });
  });

  Widget app(NepaliThemeController theme, {bool still = false}) => MediaQuery(
        data: MediaQueryData(disableAnimations: still),
        child: Directionality(
          textDirection: TextDirection.ltr,
          child: NepaliThemeTransitions(
            controller: theme,
            child: ListenableBuilder(
              listenable: theme,
              builder: (context, _) => ColoredBox(
                color: theme.value == ThemePreference.dark ? const Color(0xFF000000) : const Color(0xFFFFFFFF),
                child: Center(child: NepaliThemeToggle(controller: theme)),
              ),
            ),
          ),
        ),
      );

  testWidgets('a change runs the transition over the old theme, then clears it', (tester) async {
    final theme = NepaliThemeController(store: MemoryThemeStore({'theme': 'light'}));
    await theme.load();
    await tester.pumpWidget(app(theme));

    late Future<void> change;
    await tester.runAsync(() async {
      change = theme.set(ThemePreference.dark, origin: const Offset(10, 10));
      // Let the snapshot finish; it resolves off the test clock.
      await Future<void>.delayed(const Duration(milliseconds: 100));
    });
    await tester.pump();
    expect(theme.value, ThemePreference.dark);
    expect(
      find.descendant(of: find.byType(NepaliThemeTransitions), matching: find.byType(IgnorePointer)),
      findsOneWidget,
    );

    await tester.pump(const Duration(milliseconds: 700));
    await tester.runAsync(() => change);
    await tester.pump();
    expect(
      find.descendant(of: find.byType(NepaliThemeTransitions), matching: find.byType(IgnorePointer)),
      findsNothing,
    );
  });

  testWidgets('reduced motion changes the theme at once', (tester) async {
    final theme = NepaliThemeController(store: MemoryThemeStore({'theme': 'light'}));
    await theme.load();
    await tester.pumpWidget(app(theme, still: true));
    await theme.set(ThemePreference.dark);
    await tester.pump();
    expect(theme.value, ThemePreference.dark);
    expect(
      find.descendant(of: find.byType(NepaliThemeTransitions), matching: find.byType(IgnorePointer)),
      findsNothing,
    );
  });

  testWidgets('leaving the tree detaches from the controller', (tester) async {
    final theme = NepaliThemeController(store: MemoryThemeStore());
    await tester.pumpWidget(app(theme));
    expect(theme.host, isNotNull);
    await tester.pumpWidget(const SizedBox());
    expect(theme.host, isNull);
    await theme.set(ThemePreference.dark);
    expect(theme.value, ThemePreference.dark);
  });

  test('every built-in transition has a name the web toggle also uses, and draws every frame', () async {
    expect(ThemeTransition.values.map((t) => t.name), [
      'none',
      'fade',
      'circle',
      'sunrise',
      'flag',
      'dhunga',
      'ghanti',
      'batti',
      'changa',
    ]);
    expect(ThemeTransition.byName('changa'), ThemeTransition.changa);
    expect(ThemeTransition.byName('missing'), isNull);

    final recorder = PictureRecorder();
    final canvas = Canvas(recorder);
    final image = await (() async {
      final r = PictureRecorder();
      Canvas(r).drawRect(const Rect.fromLTWH(0, 0, 4, 3), Paint());
      return r.endRecording().toImage(4, 3);
    })();
    for (final transition in ThemeTransition.values) {
      for (var i = 0; i <= 20; i++) {
        for (final to in Brightness.values) {
          transition.paint(
            canvas,
            ThemeTransitionFrame(size: screen, t: i / 20, oldTheme: image, origin: const Offset(380, 20), to: to),
          );
        }
      }
    }
    recorder.endRecording().dispose();
    image.dispose();
  });
}
