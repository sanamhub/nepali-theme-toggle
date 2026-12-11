import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:nepali_theme_toggle/nepali_theme_toggle.dart';
import 'package:nepali_theme_toggle/src/painters.dart';

// Inside a WidgetsApp, as in a real app, so focus and its semantics behave as they would there.
Widget _app(Widget child, {TextDirection direction = TextDirection.ltr, bool still = false}) => WidgetsApp(
      color: const Color(0xFFDC143C),
      builder: (context, _) => MediaQuery(
        data: MediaQuery.of(context).copyWith(disableAnimations: still),
        child: Directionality(
          textDirection: direction,
          child: Center(child: child),
        ),
      ),
    );

NepaliThemeController _controller([ThemePreference start = ThemePreference.light]) =>
    NepaliThemeController(store: MemoryThemeStore({'theme': start.name}), transition: ThemeTransition.none);

void main() {
  testWidgets('every shape takes its size from size', (tester) async {
    final theme = _controller();
    for (final (toggle, width, height) in [
      (NepaliThemeToggle(controller: theme, size: 24), 24 * 1.8333, 24.0),
      (NepaliThemeToggle.button(controller: theme, size: 40), 40.0, 40.0),
      (NepaliThemeToggle.segmented(controller: theme), 96.0, 32.0),
      (NepaliThemeToggle.flag(controller: theme, size: 52), 52 * 0.99 / 1.3, 52.0),
    ]) {
      await tester.pumpWidget(_app(toggle));
      final size = tester.getSize(find.byType(CustomPaint).last);
      expect(size.width, moreOrLessEquals(width, epsilon: 0.01));
      expect(size.height, moreOrLessEquals(height, epsilon: 0.01));
    }
  });

  testWidgets('a tap switches the theme and every toggle follows', (tester) async {
    final theme = _controller();
    await theme.load();
    await tester.pumpWidget(
      _app(
        Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            NepaliThemeToggle(controller: theme, key: const Key('switch')),
            NepaliThemeToggle.flag(controller: theme, key: const Key('flag')),
          ],
        ),
      ),
    );
    await tester.tap(find.byKey(const Key('switch')));
    await tester.pumpAndSettle();
    expect(theme.value, ThemePreference.dark);
    expect(
      tester.getSemantics(find.byKey(const Key('flag'))),
      matchesSemantics(
        label: 'Dark theme',
        hasToggledState: true,
        isToggled: true,
        hasTapAction: true,
        hasFocusAction: true,
        isFocusable: true,
      ),
    );
    await tester.tap(find.byKey(const Key('flag')));
    await tester.pumpAndSettle();
    expect(theme.value, ThemePreference.light);
  });

  testWidgets('the switch is a labelled switch for screen readers', (tester) async {
    final theme = _controller();
    await theme.load();
    final handle = tester.ensureSemantics();
    await tester.pumpWidget(_app(NepaliThemeToggle(controller: theme, label: 'अँध्यारो')));
    expect(
      tester.getSemantics(find.byType(NepaliThemeToggle)),
      matchesSemantics(
        label: 'अँध्यारो',
        hasToggledState: true,
        isToggled: false,
        hasTapAction: true,
        hasFocusAction: true,
        isFocusable: true,
      ),
    );
    handle.dispose();
  });

  testWidgets('Enter and Space switch a focused toggle', (tester) async {
    final theme = _controller();
    await theme.load();
    final focus = FocusNode();
    addTearDown(focus.dispose);
    await tester.pumpWidget(_app(NepaliThemeToggle.button(controller: theme, focusNode: focus)));
    focus.requestFocus();
    await tester.pump();
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pumpAndSettle();
    expect(theme.value, ThemePreference.dark);
    await tester.sendKeyEvent(LogicalKeyboardKey.space);
    await tester.pumpAndSettle();
    expect(theme.value, ThemePreference.light);
  });

  testWidgets('the segmented control picks by tap and by arrow keys, mirrored in RTL', (tester) async {
    final theme = _controller();
    await theme.load();
    final focus = FocusNode();
    addTearDown(focus.dispose);
    await tester.pumpWidget(_app(NepaliThemeToggle.segmented(controller: theme, focusNode: focus)));
    final box = tester.getRect(find.byType(NepaliThemeToggle));
    await tester.tapAt(box.centerRight - const Offset(10, 0));
    await tester.pumpAndSettle();
    expect(theme.value, ThemePreference.dark);
    await tester.tapAt(box.center);
    await tester.pumpAndSettle();
    expect(theme.value, ThemePreference.system);

    focus.requestFocus();
    await tester.pump();
    await tester.sendKeyEvent(LogicalKeyboardKey.arrowLeft);
    await tester.pumpAndSettle();
    expect(theme.value, ThemePreference.light);

    await tester.pumpWidget(
      _app(
        NepaliThemeToggle.segmented(controller: theme, focusNode: focus),
        direction: TextDirection.rtl,
      ),
    );
    await tester.tapAt(box.centerLeft + const Offset(10, 0));
    await tester.pumpAndSettle();
    expect(theme.value, ThemePreference.dark, reason: 'dark sits at the inline end, on the left in RTL');
    focus.requestFocus();
    await tester.pump();
    await tester.sendKeyEvent(LogicalKeyboardKey.arrowRight);
    await tester.pumpAndSettle();
    expect(theme.value, ThemePreference.system, reason: 'right moves back towards the start in RTL');
  });

  testWidgets('the segmented control names each choice and marks the picked one', (tester) async {
    final theme = _controller(ThemePreference.system);
    await theme.load();
    final handle = tester.ensureSemantics();
    await tester.pumpWidget(_app(NepaliThemeToggle.segmented(controller: theme, systemLabel: 'Device')));
    expect(find.bySemanticsLabel('Light'), findsOneWidget);
    expect(
      tester.getSemantics(find.bySemanticsLabel('Device')),
      matchesSemantics(
        label: 'Device',
        isInMutuallyExclusiveGroup: true,
        hasCheckedState: true,
        isChecked: true,
        hasTapAction: true,
      ),
    );
    handle.dispose();
  });

  testWidgets('night dim darkens the knob only while dark', (tester) async {
    final theme = _controller(ThemePreference.dark);
    await theme.load();
    await tester.pumpWidget(_app(NepaliThemeToggle(controller: theme, night: ToggleNight.dim)));
    final painter = tester.widget<CustomPaint>(find.byType(CustomPaint).last).painter! as SwitchPainter;
    expect(painter.colors.knob(painter.on), NepaliThemeToggleColors.dimCrimson);
    expect(painter.colors.mark(painter.on), NepaliThemeToggleColors.dimEmblem);

    await theme.set(ThemePreference.light);
    await tester.pumpAndSettle();
    final day = tester.widget<CustomPaint>(find.byType(CustomPaint).last).painter! as SwitchPainter;
    expect(day.colors.knob(day.on), NepaliThemeToggleColors.defaultCrimson);
  });

  testWidgets('colours come from the widget, then the theme, then the defaults', (tester) async {
    final theme = _controller();
    await theme.load();
    await tester.pumpWidget(
      _app(
        NepaliThemeToggleTheme(
          colors: const NepaliThemeToggleColors(crimson: Color(0xFF111111), blue: Color(0xFF222222)),
          child: NepaliThemeToggle.button(
            controller: theme,
            colors: const NepaliThemeToggleColors(crimson: Color(0xFF333333)),
          ),
        ),
      ),
    );
    final painter = tester.widget<CustomPaint>(find.byType(CustomPaint).last).painter! as ButtonPainter;
    expect(painter.colors.crimson, const Color(0xFF333333));
    expect(painter.colors.blue, const Color(0xFF222222));
    expect(painter.colors.emblem, NepaliThemeToggleColors.defaultEmblem);
  });

  testWidgets('with reduced motion the knob moves at once', (tester) async {
    final theme = _controller();
    await theme.load();
    await tester.pumpWidget(_app(NepaliThemeToggle(controller: theme), still: true));
    await theme.set(ThemePreference.dark);
    await tester.pump();
    final painter = tester.widget<CustomPaint>(find.byType(CustomPaint).last).painter! as SwitchPainter;
    expect(painter.on, 1);
  });

  testWidgets('the knob eases across over 450 ms', (tester) async {
    final theme = _controller();
    await theme.load();
    await tester.pumpWidget(_app(NepaliThemeToggle(controller: theme)));
    await theme.set(ThemePreference.dark);
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 150));
    final midway = tester.widget<CustomPaint>(find.byType(CustomPaint).last).painter! as SwitchPainter;
    expect(midway.on, inExclusiveRange(0, 1));
    await tester.pump(const Duration(milliseconds: 300));
    final done = tester.widget<CustomPaint>(find.byType(CustomPaint).last).painter! as SwitchPainter;
    expect(done.on, 1);
  });

  test('the painters repaint only on change', () {
    const colors = NepaliThemeToggleColors();
    final resolved = colors.resolve(night: ToggleNight.bright, foreground: const Color(0xFF000000));
    final a = SwitchPainter(on: 0, colors: resolved, rtl: false, hover: false);
    expect(a.shouldRepaint(SwitchPainter(on: 0, colors: resolved, rtl: false, hover: false)), isFalse);
    expect(a.shouldRepaint(SwitchPainter(on: 1, colors: resolved, rtl: false, hover: false)), isTrue);
  });
}
