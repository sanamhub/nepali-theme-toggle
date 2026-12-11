// The toggle's drawing, to the same measures as the web component's styles: every length is in em,
// the toggle's size, so each variant scales as one piece.

import 'dart:math' as math;
import 'dart:typed_data';

import 'package:flutter/widgets.dart';

import 'colors.dart';
import 'glyphs.g.dart';

final Path _sunRays = sunRays();
final Path _moon = Path()
  ..addPath(moonCrescent(), Offset.zero)
  ..addOval(Rect.fromCircle(center: moonDiscCentre, radius: moonDiscRadius))
  ..addPath(moonRays(), Offset.zero);

/// The sun, fitted to [box], turned by [turns] radians and scaled by [scale] about its centre.
void paintSun(Canvas canvas, Rect box, Color color, {double turns = 0, double scale = 1}) {
  if (color.a == 0) return;
  final paint = Paint()
    ..color = color
    ..isAntiAlias = true;
  canvas.save();
  canvas.translate(box.center.dx, box.center.dy);
  canvas.rotate(turns);
  canvas.scale(box.width / sunViewBox.width * scale);
  canvas.translate(-sunViewBox.center.dx, -sunViewBox.center.dy);
  canvas.drawCircle(sunDiscCentre, sunDiscRadius, paint);
  canvas.drawPath(_sunRays, paint);
  canvas.restore();
}

/// The moon, fitted to [box], turned by [turns] radians and scaled by [scale] about its centre.
void paintMoon(Canvas canvas, Rect box, Color color, {double turns = 0, double scale = 1}) {
  if (color.a == 0) return;
  canvas.save();
  canvas.translate(box.center.dx, box.center.dy);
  canvas.rotate(turns);
  canvas.scale(box.width / moonViewBox.width * scale);
  canvas.translate(-moonViewBox.center.dx, -moonViewBox.center.dy);
  canvas.drawPath(_moon, Paint()..color = color);
  canvas.restore();
}

/// The system choice: a half-filled disc in a ring, in the sun's view box.
void paintSystem(Canvas canvas, Rect box, Color color) {
  if (color.a == 0) return;
  canvas.save();
  canvas.translate(box.center.dx, box.center.dy);
  canvas.scale(box.width / 26);
  final half = Path()
    ..moveTo(0, -11)
    ..arcToPoint(const Offset(0, 11), radius: const Radius.circular(11))
    ..close();
  canvas.drawPath(half, Paint()..color = color);
  canvas.drawCircle(
    Offset.zero,
    9.6,
    Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.8,
  );
  canvas.restore();
}

Color _fade(Color color, double opacity) => color.withValues(alpha: color.a * opacity.clamp(0, 1));

void _paintKnobShadow(Canvas canvas, Offset centre, double radius, double em) {
  canvas.drawCircle(
    centre.translate(0, 0.03 * em),
    radius,
    Paint()
      ..color = const Color(0x38000000)
      ..maskFilter = MaskFilter.blur(BlurStyle.normal, 0.05 * em),
  );
}

void _paintSunAndMoon(Canvas canvas, Rect box, Color color, double on) {
  paintSun(canvas, box, _fade(color, 1 - on), turns: on * math.pi / 2, scale: 1 - on * 0.4);
  paintMoon(canvas, box, _fade(color, on), turns: (1 - on) * -math.pi / 2, scale: 0.6 + on * 0.4);
}

double _borderWidth(double em) => math.max(1, 0.0417 * em);

void _paintTrack(Canvas canvas, Size size, double em, ResolvedToggleColors colors, bool hover) {
  final bw = _borderWidth(em);
  final outer = RRect.fromRectAndRadius(Offset.zero & size, Radius.circular(size.height / 2));
  canvas.drawRRect(outer, Paint()..color = colors.track);
  canvas.drawRRect(
    outer.deflate(bw / 2),
    Paint()
      ..color = hover ? colors.borderHover : colors.border
      ..style = PaintingStyle.stroke
      ..strokeWidth = bw,
  );
}

/// The switch: a track with a crimson knob that carries the sun or the moon.
class SwitchPainter extends CustomPainter {
  SwitchPainter({required this.on, required this.colors, required this.rtl, required this.hover});

  final double on;
  final ResolvedToggleColors colors;
  final bool rtl;
  final bool hover;

  @override
  void paint(Canvas canvas, Size size) {
    final em = size.height;
    _paintTrack(canvas, size, em, colors, hover);
    final bw = _borderWidth(em);
    final radius = 0.375 * em;
    final start = bw + 0.0833 * em + radius + on * 0.8333 * em;
    final centre = Offset(rtl ? size.width - start : start, size.height / 2);
    _paintKnobShadow(canvas, centre, radius, em);
    canvas.drawCircle(centre, radius, Paint()..color = colors.knob(on));
    _paintSunAndMoon(canvas, Rect.fromCircle(center: centre, radius: 0.29 * em), colors.mark(on), on);
  }

  @override
  bool shouldRepaint(SwitchPainter old) => old.on != on || old.colors != colors || old.rtl != rtl || old.hover != hover;
}

/// The button: a crimson disc with a blue rim, the sun or the moon on it.
class ButtonPainter extends CustomPainter {
  ButtonPainter({required this.on, required this.colors});

  final double on;
  final ResolvedToggleColors colors;

  @override
  void paint(Canvas canvas, Size size) {
    final em = size.height;
    final centre = size.center(Offset.zero);
    canvas.drawCircle(centre, em / 2, Paint()..color = colors.knob(on));
    canvas.drawCircle(
      centre,
      em / 2 - 0.035 * em,
      Paint()
        ..color = colors.blue
        ..style = PaintingStyle.stroke
        ..strokeWidth = 0.07 * em,
    );
    _paintSunAndMoon(canvas, Rect.fromCircle(center: centre, radius: 0.31 * em), colors.mark(on), on);
  }

  @override
  bool shouldRepaint(ButtonPainter old) => old.on != on || old.colors != colors;
}

/// The segmented control: light, system and dark, with a crimson pill under the choice.
class SegmentedPainter extends CustomPainter {
  SegmentedPainter({
    required this.pick,
    required this.on,
    required this.colors,
    required this.rtl,
    required this.hovered,
  });

  /// 0 light, 1 system, 2 dark, animated between.
  final double pick;
  final double on;
  final ResolvedToggleColors colors;
  final bool rtl;

  /// The option under the pointer, or null.
  final int? hovered;

  /// The centre of option [index] along the control, from its inline start, in em.
  static double optionCentre(double em, int index) => _borderWidth(em) + (0.125 + 0.4167 + index * 0.9167) * em;

  @override
  void paint(Canvas canvas, Size size) {
    final em = size.height;
    _paintTrack(canvas, size, em, colors, false);
    double x(double fromStart) => rtl ? size.width - fromStart : fromStart;
    final bw = _borderWidth(em);
    final pill = Offset(x(bw + (0.125 + 0.4167 + pick * 0.9167) * em), size.height / 2);
    _paintKnobShadow(canvas, pill, 0.4167 * em, em);
    canvas.drawCircle(pill, 0.4167 * em, Paint()..color = colors.knob(on));
    for (var i = 0; i < 3; i++) {
      final checked = (1 - (pick - i).abs()).clamp(0.0, 1.0);
      final rest = hovered == i ? colors.foreground : _fade(colors.foreground, 0.62);
      final color = Color.lerp(rest, colors.mark(on), checked)!;
      final box = Rect.fromCircle(center: Offset(x(optionCentre(em, i)), size.height / 2), radius: 0.24 * em);
      switch (i) {
        case 0:
          paintSun(canvas, box, color);
        case 1:
          paintSystem(canvas, box, color);
        default:
          paintMoon(canvas, box, color);
      }
    }
  }

  @override
  bool shouldRepaint(SegmentedPainter old) =>
      old.pick != pick || old.on != on || old.colors != colors || old.rtl != rtl || old.hovered != hovered;
}

/// The flag of Nepal, with the moon brightening at night and the sun by day. It keeps the flag's
/// own colours in both themes.
class FlagPainter extends CustomPainter {
  FlagPainter({required this.on, required this.colors});

  final double on;
  final ResolvedToggleColors colors;

  // The emblems on the flag, in flag units: the moon at (.25, .42) and the sun at (.25, 1.005).
  static Float64List _place(double scale, double x, double y) =>
      Float64List.fromList([scale, 0, 0, 0, 0, scale, 0, 0, 0, 0, 1, 0, x, y, 0, 1]);
  static final Path _moonOnFlag = _moon.transform(_place(0.0125, 0.25, 0.42 - 0.0125 * 28.2));
  static final Path _sunOnFlag = (Path()
        ..addOval(Rect.fromCircle(center: sunDiscCentre, radius: sunDiscRadius))
        ..addPath(_sunRays, Offset.zero))
      .transform(_place(0.0135, 0.25, 1.005));
  static final Path _cloth = Path()..addPolygon(flagOutline, true);

  @override
  void paint(Canvas canvas, Size size) {
    // The view box -.04 -.04 1.08 1.4133, fitted and centred.
    const view = Rect.fromLTWH(-0.04, -0.04, 1.08, 1.4133);
    final scale = math.min(size.width / view.width, size.height / view.height);
    canvas.save();
    canvas.translate(
      (size.width - view.width * scale) / 2 - view.left * scale,
      (size.height - view.height * scale) / 2 - view.top * scale,
    );
    canvas.scale(scale);
    canvas.drawPath(_cloth, Paint()..color = colors.crimson);
    canvas.drawPath(
      _cloth,
      Paint()
        ..color = colors.blue
        ..style = PaintingStyle.stroke
        ..strokeWidth = 0.07
        ..strokeJoin = StrokeJoin.miter
        ..strokeMiterLimit = 10,
    );
    _emblem(canvas, _moonOnFlag, 0.35 + on * 0.65, (1 - on) * -25, 0.82 + on * 0.18);
    _emblem(canvas, _sunOnFlag, 1 - on * 0.65, on * 60, 1 - on * 0.18);
    canvas.restore();
  }

  void _emblem(Canvas canvas, Path path, double opacity, double degrees, double scale) {
    final centre = path.getBounds().center;
    canvas.save();
    canvas.translate(centre.dx, centre.dy);
    canvas.rotate(degrees * math.pi / 180);
    canvas.scale(scale);
    canvas.translate(-centre.dx, -centre.dy);
    canvas.drawPath(path, Paint()..color = _fade(colors.emblem, opacity));
    canvas.restore();
  }

  @override
  bool shouldRepaint(FlagPainter old) => old.on != on || old.colors != colors;
}

/// The keyboard focus ring around a toggle's [shape], [gap] outside it.
class FocusRingPainter extends CustomPainter {
  FocusRingPainter({required this.color, required this.width, required this.gap, required this.shape});

  final Color color;
  final double width;
  final double gap;

  /// The toggle's outline in its own box.
  final RRect Function(Size size) shape;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRRect(
      shape(size).inflate(gap + width / 2),
      Paint()
        ..color = color
        ..style = PaintingStyle.stroke
        ..strokeWidth = width,
    );
  }

  @override
  bool shouldRepaint(FocusRingPainter old) => old.color != color || old.width != width || old.gap != gap;
}
