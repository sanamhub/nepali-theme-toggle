// How the app turns from one theme to the other. Before the theme changes, the app is snapshot;
// after it changes, each frame draws the old theme's snapshot over the new theme and takes it away:
// a crossfade, a circle that opens from the toggle, the sun rising or night falling across the
// screen, the flag sweeping across from its hoist, and four playful turns from the web site: a
// stone thrown into the corner, a temple bell, load-shedding and a Dashain kite. With animations
// turned off (the platform's reduce-motion setting), the theme simply changes.

import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

import 'controller.dart';
import 'fun.dart';
import 'glyphs.g.dart';

/// One frame of a [ThemeTransition]: what it knows, and the old theme to draw.
class ThemeTransitionFrame {
  ThemeTransitionFrame({
    required this.size,
    required this.t,
    required this.oldTheme,
    required this.origin,
    required this.to,
    this.curve,
  });

  /// The area the transition covers: the app's size.
  final Size size;

  /// How far along the transition is, from 0 to 1, without easing.
  final double t;

  /// The app as it looked in the old theme.
  final ui.Image oldTheme;

  /// Where the change came from, usually the toggle's centre; the area's centre when unknown.
  final Offset origin;

  /// The theme being switched to.
  final ui.Brightness to;

  /// An easing chosen on the controller, to use instead of the transition's own.
  final Curve? curve;

  /// Milliseconds into the transition, on its default timeline: a transition run longer or shorter
  /// than its [ThemeTransition.duration] keeps its timing in proportion.
  double msOf(ThemeTransition transition) => t * transition.duration.inMilliseconds;

  /// Draws the old theme over the new one, except where [except] has uncovered the new theme.
  /// [brightness] darkens it (0 is black) and [shift] moves it, for a shake.
  void drawOld(Canvas canvas, {Path? except, double opacity = 1, double brightness = 1, Offset shift = Offset.zero}) {
    if (opacity <= 0) return;
    final bounds = Offset.zero & size;
    final paint = Paint()
      ..filterQuality = FilterQuality.low
      ..color = Color.fromRGBO(0, 0, 0, opacity.clamp(0, 1));
    if (brightness < 1) {
      final b = brightness.clamp(0.0, 1.0);
      paint.colorFilter = ColorFilter.matrix([b, 0, 0, 0, 0, 0, b, 0, 0, 0, 0, 0, b, 0, 0, 0, 0, 0, 1, 0]);
    }
    canvas.save();
    if (except != null) canvas.clipPath(Path.combine(PathOperation.difference, Path()..addRect(bounds), except));
    canvas.drawImageRect(
      oldTheme,
      Rect.fromLTWH(0, 0, oldTheme.width.toDouble(), oldTheme.height.toDouble()),
      bounds.shift(shift),
      paint,
    );
    canvas.restore();
  }
}

/// How the app turns from one theme to the other. Pick a built-in one, or extend this class and
/// draw your own with [paint].
abstract class ThemeTransition {
  const ThemeTransition(this.name);

  /// The name, as the web toggle's `transition` attribute spells it.
  final String name;

  /// How long it takes by default.
  Duration get duration;

  /// Draws one frame over the new theme; call [ThemeTransitionFrame.drawOld] for the old one.
  void paint(Canvas canvas, ThemeTransitionFrame frame);

  /// The theme changes at once.
  static const ThemeTransition none = _None();

  /// The new theme fades in over the old one.
  static const ThemeTransition fade = _Fade();

  /// A circle opens from the toggle.
  static const ThemeTransition circle = _Reveal(
    'circle',
    Duration(milliseconds: 650),
    Cubic(0.22, 1, 0.36, 1),
    _circleArea,
  );

  /// Night falls from the top; the sun rises from the bottom.
  static const ThemeTransition sunrise = _Reveal(
    'sunrise',
    Duration(milliseconds: 750),
    Cubic(0.22, 1, 0.36, 1),
    _sunriseArea,
  );

  /// The flag sweeps across from its hoist, the new theme led by its two pennants.
  static const ThemeTransition flag = _Reveal('flag', Duration(milliseconds: 950), Cubic(0.65, 0, 0.35, 1), _flagArea);

  /// ढुङ्गा: a stone thrown from the toggle cracks the top corner, and the new theme breaks through.
  static const ThemeTransition dhunga = Dhunga();

  /// घण्टी: a temple bell drops in over the toggle and rings; each ring sends the new theme further.
  static const ThemeTransition ghanti = Ghanti();

  /// बत्ती गयो: load-shedding. The lights flicker and go out, and come back in the other theme.
  static const ThemeTransition batti = Batti();

  /// चङ्गा: a Dashain kite in the flag's colours flies across, and the new theme follows it.
  static const ThemeTransition changa = Changa();

  /// The built-in transitions.
  static const List<ThemeTransition> values = [none, fade, circle, sunrise, flag, dhunga, ghanti, batti, changa];

  /// The built-in transition called [name], or null.
  static ThemeTransition? byName(String name) {
    for (final transition in values) {
      if (transition.name == name) return transition;
    }
    return null;
  }

  @override
  String toString() => 'ThemeTransition.$name';
}

class _None extends ThemeTransition {
  const _None() : super('none');

  @override
  Duration get duration => Duration.zero;

  @override
  void paint(Canvas canvas, ThemeTransitionFrame frame) {}
}

class _Fade extends ThemeTransition {
  const _Fade() : super('fade');

  @override
  Duration get duration => const Duration(milliseconds: 400);

  @override
  void paint(Canvas canvas, ThemeTransitionFrame frame) =>
      frame.drawOld(canvas, opacity: 1 - (frame.curve ?? Curves.ease).transform(frame.t));
}

typedef _Area = Path Function(Size size, double t, Offset origin, ui.Brightness to);

class _Reveal extends ThemeTransition {
  const _Reveal(super.name, this.duration, this.curve, this.area);

  @override
  final Duration duration;
  final Curve curve;
  final _Area area;

  @override
  void paint(Canvas canvas, ThemeTransitionFrame frame) => frame.drawOld(
        canvas,
        except: area(frame.size, (frame.curve ?? curve).transform(frame.t), frame.origin, frame.to),
      );
}

Path _circleArea(Size size, double t, Offset origin, ui.Brightness to) =>
    Path()..addOval(Rect.fromCircle(center: origin, radius: farthestCorner(size, origin) * t));

Path _sunriseArea(Size size, double t, Offset origin, ui.Brightness to) => Path()
  ..addRect(
    to == ui.Brightness.dark
        ? Rect.fromLTRB(0, 0, size.width, size.height * t)
        : Rect.fromLTRB(0, size.height * (1 - t), size.width, size.height),
  );

// The flag's fly side leads, from the top of the hoist to the upper pennant's point G, back to E and
// down to the lower pennant's point B. The flag is as tall as the area and slides at one size, from
// fully off the left edge to fully off the right.
Path _flagArea(Size size, double t, Offset origin, ui.Brightness to) {
  final a = flagOutline[0], b = flagOutline[1], e = flagOutline[2], g = flagOutline[3];
  final scale = size.height / a.dy;
  const pad = 2.0;
  final start = -pad - scale;
  final left = start + (size.width + pad - start) * t;
  return Path()
    ..addPolygon([
      Offset(start, -pad),
      Offset(left, -pad),
      Offset(left + g.dx * scale, g.dy * scale),
      Offset(left + e.dx * scale, e.dy * scale),
      Offset(left + b.dx * scale, size.height + pad),
      Offset(start, size.height + pad),
    ], true);
}

/// The distance from [origin] to the farthest corner of [size].
double farthestCorner(Size size, Offset origin) => math.sqrt(
      math.pow(math.max(origin.dx, size.width - origin.dx), 2) +
          math.pow(math.max(origin.dy, size.height - origin.dy), 2),
    );

/// The part of a [size] area the new theme covers at eased progress [t] of a circle, sunrise or
/// flag transition. Exposed for tests.
@visibleForTesting
Path revealedArea(ThemeTransition kind, Size size, double t, {Offset? origin, ui.Brightness to = ui.Brightness.dark}) {
  final from = origin ?? size.center(Offset.zero);
  return switch (kind.name) {
    'circle' => _circleArea(size, t, from, to),
    'sunrise' => _sunriseArea(size, t, from, to),
    'flag' => _flagArea(size, t, from, to),
    _ => Path()..addRect(Offset.zero & size),
  };
}

/// Runs the [NepaliThemeController]'s transition over [child] whenever the theme changes. Put it
/// around the app's content, in `MaterialApp.builder`:
///
/// ```dart
/// MaterialApp(
///   themeMode: ThemeMode.values.byName(theme.value.name),
///   builder: (context, child) => NepaliThemeTransitions(controller: theme, child: child!),
/// )
/// ```
class NepaliThemeTransitions extends StatefulWidget {
  const NepaliThemeTransitions({super.key, required this.controller, required this.child});

  /// The controller whose changes this animates.
  final NepaliThemeController controller;

  /// The app's content.
  final Widget child;

  @override
  State<NepaliThemeTransitions> createState() => NepaliThemeTransitionsState();
}

/// The state of a [NepaliThemeTransitions]. The controller calls [run]; apps do not need to.
class NepaliThemeTransitionsState extends State<NepaliThemeTransitions> with SingleTickerProviderStateMixin {
  final GlobalKey _boundary = GlobalKey();
  late final AnimationController _progress;
  ui.Image? _old;
  ThemeTransition _kind = ThemeTransition.none;
  Curve? _curve;
  Offset? _origin;
  ui.Brightness _to = ui.Brightness.dark;

  @override
  void initState() {
    super.initState();
    // Made here, not lazily: a first use in dispose would look up TickerMode in a deactivated tree.
    _progress = AnimationController(vsync: this);
    widget.controller.attach(this);
  }

  @override
  void didUpdateWidget(NepaliThemeTransitions oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.controller != widget.controller) {
      if (oldWidget.controller.host == this) oldWidget.controller.attach(null);
      widget.controller.attach(this);
    }
  }

  @override
  void dispose() {
    if (widget.controller.host == this) widget.controller.attach(null);
    _progress.dispose();
    _old?.dispose();
    super.dispose();
  }

  /// Runs [update] (the theme change) with the controller's transition. Completes when the
  /// animation ends, or at once when it cannot run.
  Future<void> run(VoidCallback update, {Offset? origin, required ui.Brightness to}) async {
    final controller = widget.controller;
    final kind = controller.transition;
    final duration = controller.duration ?? kind.duration;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    // A second change while one runs: finish the first at once, then start again from what shows.
    _finish();
    final boundary = _boundary.currentContext?.findRenderObject();
    if (duration == Duration.zero || still || boundary is! RenderRepaintBoundary || !boundary.hasSize) {
      update();
      return;
    }
    ui.Image image;
    try {
      image = await boundary.toImage(pixelRatio: MediaQuery.devicePixelRatioOf(context));
    } catch (_) {
      // Snapshots can fail (a platform view in the tree, a lost context): change without animating.
      update();
      return;
    }
    if (!mounted) {
      image.dispose();
      update();
      return;
    }
    final box = context.findRenderObject() as RenderBox?;
    setState(() {
      _old = image;
      _kind = kind;
      _curve = controller.curve;
      _origin = origin == null || box == null ? null : box.globalToLocal(origin);
      _to = to;
    });
    update();
    _progress.duration = duration;
    try {
      await _progress.forward(from: 0).orCancel;
    } on TickerCanceled {
      // Another change took over, or the widget left the tree.
    }
    if (_old == image) _finish();
  }

  void _finish() {
    final old = _old;
    if (old == null) return;
    _progress.stop();
    if (mounted) {
      setState(() => _old = null);
    } else {
      _old = null;
    }
    old.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final old = _old;
    return Stack(
      fit: StackFit.passthrough,
      textDirection: TextDirection.ltr,
      children: [
        RepaintBoundary(key: _boundary, child: widget.child),
        if (old != null)
          Positioned.fill(
            child: IgnorePointer(
              child: CustomPaint(
                painter: _TransitionPainter(
                  image: old,
                  progress: _progress,
                  kind: _kind,
                  origin: _origin,
                  to: _to,
                  curve: _curve,
                ),
              ),
            ),
          ),
      ],
    );
  }
}

class _TransitionPainter extends CustomPainter {
  _TransitionPainter({
    required this.image,
    required this.progress,
    required this.kind,
    required this.origin,
    required this.to,
    required this.curve,
  }) : super(repaint: progress);

  final ui.Image image;
  final Animation<double> progress;
  final ThemeTransition kind;
  final Offset? origin;
  final ui.Brightness to;
  final Curve? curve;

  @override
  void paint(Canvas canvas, Size size) {
    kind.paint(
      canvas,
      ThemeTransitionFrame(
        size: size,
        t: progress.value,
        oldTheme: image,
        origin: origin ?? size.center(Offset.zero),
        to: to,
        curve: curve,
      ),
    );
  }

  @override
  bool shouldRepaint(_TransitionPainter oldDelegate) =>
      oldDelegate.image != image || oldDelegate.kind != kind || oldDelegate.origin != origin || oldDelegate.to != to;
}
