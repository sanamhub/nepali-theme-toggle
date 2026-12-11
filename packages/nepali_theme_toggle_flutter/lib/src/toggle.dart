import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';
import 'package:flutter/services.dart';

import 'colors.dart';
import 'controller.dart';
import 'painters.dart';

enum _Variant { track, button, segmented, flag }

/// The light and dark toggle from Nepal's flag: the sun for light, the moon for dark.
///
/// Four shapes share one [NepaliThemeController], so every toggle on screen moves together:
/// the default switch, [NepaliThemeToggle.button], [NepaliThemeToggle.segmented] (light, system
/// and dark) and [NepaliThemeToggle.flag].
class NepaliThemeToggle extends StatefulWidget {
  /// A switch: a track with a crimson knob that carries the sun or the moon.
  const NepaliThemeToggle({
    super.key,
    required this.controller,
    this.size = 32,
    this.night = ToggleNight.bright,
    this.colors,
    this.label = 'Dark theme',
    this.focusNode,
    this.autofocus = false,
  })  : _variant = _Variant.track,
        lightLabel = 'Light',
        systemLabel = 'System',
        darkLabel = 'Dark';

  /// A round button: a crimson disc with a blue rim, the sun or the moon on it.
  const NepaliThemeToggle.button({
    super.key,
    required this.controller,
    this.size = 32,
    this.night = ToggleNight.bright,
    this.colors,
    this.label = 'Dark theme',
    this.focusNode,
    this.autofocus = false,
  })  : _variant = _Variant.button,
        lightLabel = 'Light',
        systemLabel = 'System',
        darkLabel = 'Dark';

  /// Three choices, light, system and dark, with a crimson pill under the one picked.
  const NepaliThemeToggle.segmented({
    super.key,
    required this.controller,
    this.size = 32,
    this.night = ToggleNight.bright,
    this.colors,
    this.label = 'Theme',
    this.lightLabel = 'Light',
    this.systemLabel = 'System',
    this.darkLabel = 'Dark',
    this.focusNode,
    this.autofocus = false,
  }) : _variant = _Variant.segmented;

  /// The flag of Nepal itself, its moon brightening at night and its sun by day.
  const NepaliThemeToggle.flag({
    super.key,
    required this.controller,
    this.size = 32,
    this.colors,
    this.label = 'Dark theme',
    this.focusNode,
    this.autofocus = false,
  })  : _variant = _Variant.flag,
        night = ToggleNight.bright,
        lightLabel = 'Light',
        systemLabel = 'System',
        darkLabel = 'Dark';

  /// The theme this toggle shows and changes.
  final NepaliThemeController controller;

  /// The toggle's height in logical pixels, which every other measure scales from. Default 32, the
  /// height of a Material switch. Keep it at 24 or more, the smallest comfortable touch target.
  final double size;

  /// How the knob looks while dark. [ToggleNight.dim] draws it in a deep crimson.
  final ToggleNight night;

  /// Colours for this toggle. Unset ones come from the nearest [NepaliThemeToggleTheme], then the
  /// defaults.
  final NepaliThemeToggleColors? colors;

  /// The name screen readers give the toggle. For the switch, button and flag it is read with its
  /// on or off state, so it names the dark theme.
  final String label;

  /// The segmented control's three choices, for screen readers.
  final String lightLabel;
  final String systemLabel;
  final String darkLabel;

  final FocusNode? focusNode;
  final bool autofocus;

  final _Variant _variant;

  /// The toggle's width for its height, per shape.
  double get _aspect => switch (_variant) {
        _Variant.track => 1.8333,
        _Variant.button => 1,
        _Variant.segmented => 3,
        _Variant.flag => 0.99 / 1.3,
      };

  @override
  State<NepaliThemeToggle> createState() => _NepaliThemeToggleState();
}

const _ease = Cubic(0.22, 1, 0.36, 1);
const _duration = Duration(milliseconds: 450);

class _NepaliThemeToggleState extends State<NepaliThemeToggle> {
  bool _hover = false;
  bool _pressed = false;
  bool _focused = false;
  int? _hoveredOption;
  FocusNode? _ownFocus;

  FocusNode get _focusNode => widget.focusNode ?? (_ownFocus ??= FocusNode(debugLabel: 'NepaliThemeToggle'));

  @override
  void dispose() {
    _ownFocus?.dispose();
    super.dispose();
  }

  Offset _centre() {
    final box = context.findRenderObject() as RenderBox?;
    return box == null || !box.hasSize ? Offset.zero : box.localToGlobal(box.size.center(Offset.zero));
  }

  void _toggle() => widget.controller.toggle(origin: _centre());

  void _pick(ThemePreference preference) => widget.controller.set(preference, origin: _centre());

  bool get _rtl => Directionality.of(context) == TextDirection.rtl;

  void _step(int by) {
    final order = ThemePreference.values;
    final next = (widget.controller.value.index + by) % order.length;
    _pick(order[next]);
  }

  int _optionAt(Offset local, double width) {
    final em = widget.size;
    final fromStart = _rtl ? width - local.dx : local.dx;
    var best = 0;
    for (var i = 1; i < 3; i++) {
      if ((fromStart - SegmentedPainter.optionCentre(em, i)).abs() <
          (fromStart - SegmentedPainter.optionCentre(em, best)).abs()) {
        best = i;
      }
    }
    return best;
  }

  @override
  Widget build(BuildContext context) {
    final foreground =
        IconTheme.of(context).color ?? DefaultTextStyle.of(context).style.color ?? const Color(0xFF000000);
    final colors = (widget.colors ?? const NepaliThemeToggleColors())
        .merge(NepaliThemeToggleTheme.maybeOf(context))
        .resolve(night: widget.night, foreground: foreground);
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final platform = MediaQuery.maybePlatformBrightnessOf(context) ?? ui.Brightness.light;
    final em = widget.size;
    final size = Size(em * widget._aspect, em);

    return ListenableBuilder(
      listenable: widget.controller,
      builder: (context, _) {
        final preference = widget.controller.value;
        final dark = preference.resolve(platform) == ui.Brightness.dark;
        final segmented = widget._variant == _Variant.segmented;

        Widget drawing = TweenAnimationBuilder<double>(
          tween: Tween(end: dark ? 1 : 0),
          duration: still ? Duration.zero : _duration,
          curve: _ease,
          builder: (context, on, _) => TweenAnimationBuilder<double>(
            tween: Tween(end: preference.index.toDouble()),
            duration: still ? Duration.zero : _duration,
            curve: _ease,
            builder: (context, pick, _) => CustomPaint(
              size: size,
              painter: switch (widget._variant) {
                _Variant.track => SwitchPainter(on: on, colors: colors, rtl: _rtl, hover: _hover),
                _Variant.button => ButtonPainter(on: on, colors: colors),
                _Variant.segmented => SegmentedPainter(
                    pick: pick,
                    on: on,
                    colors: colors,
                    rtl: _rtl,
                    hovered: _hoveredOption,
                  ),
                _Variant.flag => FlagPainter(on: on, colors: colors),
              },
              foregroundPainter: _focused
                  ? FocusRingPainter(
                      color: colors.ring,
                      width: em * 0.08 < 2 ? 2 : em * 0.08,
                      gap: em * 0.08 < 2 ? 2 : em * 0.08,
                      shape: (s) => widget._variant == _Variant.flag
                          ? RRect.fromRectAndRadius(Offset.zero & s, Radius.zero)
                          : RRect.fromRectAndRadius(Offset.zero & s, Radius.circular(s.height / 2)),
                    )
                  : null,
            ),
          ),
        );

        // The button and the flag grow a little under the pointer and press in when tapped.
        if (widget._variant == _Variant.button || widget._variant == _Variant.flag) {
          final scale = _pressed ? 0.94 : (_hover && widget._variant == _Variant.button ? 1.06 : 1.0);
          drawing = AnimatedScale(
            scale: scale,
            duration: still ? Duration.zero : const Duration(milliseconds: 200),
            child: AnimatedRotation(
              turns: _hover && !_pressed && widget._variant == _Variant.flag ? -3 / 360 : 0,
              duration: still ? Duration.zero : const Duration(milliseconds: 200),
              child: drawing,
            ),
          );
        }

        final gestures = GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTapDown: (_) => setState(() => _pressed = true),
          onTapCancel: () => setState(() => _pressed = false),
          onTapUp: (details) {
            setState(() => _pressed = false);
            if (segmented) {
              _pick(ThemePreference.values[_optionAt(details.localPosition, size.width)]);
            } else {
              _toggle();
            }
          },
          child: ExcludeSemantics(child: drawing),
        );

        final focusable = FocusableActionDetector(
          focusNode: _focusNode,
          includeFocusSemantics: false,
          onFocusChange: (_) => setState(() {}),
          autofocus: widget.autofocus,
          mouseCursor: SystemMouseCursors.click,
          onShowFocusHighlight: (value) => setState(() => _focused = value),
          onShowHoverHighlight: (value) => setState(() => _hover = value),
          shortcuts: {
            const SingleActivator(LogicalKeyboardKey.enter): const ActivateIntent(),
            const SingleActivator(LogicalKeyboardKey.numpadEnter): const ActivateIntent(),
            const SingleActivator(LogicalKeyboardKey.space): const ActivateIntent(),
            if (segmented) ...{
              SingleActivator(_rtl ? LogicalKeyboardKey.arrowLeft : LogicalKeyboardKey.arrowRight): const _StepIntent(
                1,
              ),
              SingleActivator(_rtl ? LogicalKeyboardKey.arrowRight : LogicalKeyboardKey.arrowLeft): const _StepIntent(
                -1,
              ),
              const SingleActivator(LogicalKeyboardKey.arrowDown): const _StepIntent(1),
              const SingleActivator(LogicalKeyboardKey.arrowUp): const _StepIntent(-1),
            },
          },
          actions: {
            ActivateIntent: CallbackAction<ActivateIntent>(onInvoke: (_) => segmented ? _step(1) : _toggle()),
            _StepIntent: CallbackAction<_StepIntent>(onInvoke: (intent) => _step(intent.by)),
          },
          child: segmented
              ? MouseRegion(
                  onHover: (event) => setState(() => _hoveredOption = _optionAt(event.localPosition, size.width)),
                  onExit: (_) => setState(() => _hoveredOption = null),
                  child: gestures,
                )
              : gestures,
        );

        if (!segmented) {
          return Semantics(
            container: true,
            toggled: dark,
            label: widget.label,
            onTap: _toggle,
            focusable: true,
            focused: _focusNode.hasPrimaryFocus,
            onFocus: _focusNode.requestFocus,
            child: focusable,
          );
        }
        final labels = [widget.lightLabel, widget.systemLabel, widget.darkLabel];
        return Semantics(
          container: true,
          label: widget.label,
          focusable: true,
          focused: _focusNode.hasPrimaryFocus,
          onFocus: _focusNode.requestFocus,
          child: Stack(
            children: [
              focusable,
              // One node per choice, where it is drawn, for screen readers.
              for (var i = 0; i < 3; i++)
                Positioned(
                  top: 0,
                  bottom: 0,
                  left: _rtl ? null : SegmentedPainter.optionCentre(em, i) - 0.4167 * em,
                  right: _rtl ? SegmentedPainter.optionCentre(em, i) - 0.4167 * em : null,
                  width: 0.8333 * em,
                  child: Semantics(
                    inMutuallyExclusiveGroup: true,
                    checked: preference.index == i,
                    label: labels[i],
                    onTap: () => _pick(ThemePreference.values[i]),
                    child: const SizedBox.expand(),
                  ),
                ),
            ],
          ),
        );
      },
    );
  }
}

class _StepIntent extends Intent {
  const _StepIntent(this.by);
  final int by;
}
