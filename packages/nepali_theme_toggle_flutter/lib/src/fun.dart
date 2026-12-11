// The playful turns, nods to Nepal's feeds: a stone thrown into the corner, a bell rung over the
// toggle, load-shedding, a Dashain kite. The same timings, props and colours as on the web site.

import 'dart:math' as math;

import 'package:flutter/animation.dart';
import 'package:flutter/painting.dart';

import 'svg_path.dart';
import 'transitions.dart';

const Cubic _ease = Cubic(0.22, 1, 0.36, 1);

double _clamp(double v) => v.clamp(0.0, 1.0);

/// Progress through [from] .. [from] + [length] milliseconds at [ms], clamped to 0..1.
double _span(double ms, double from, double length) => _clamp((ms - from) / length);

/// A value along keyframes: [values] at [offsets] (0 to 1), straight lines between, held at the ends.
double _keys(double u, List<double> offsets, List<double> values) {
  if (u <= offsets.first) return values.first;
  for (var i = 1; i < offsets.length; i++) {
    if (u <= offsets[i]) {
      final local = (u - offsets[i - 1]) / (offsets[i] - offsets[i - 1]);
      return values[i - 1] + (values[i] - values[i - 1]) * local;
    }
  }
  return values.last;
}

List<double> _even(int n) => List.generate(n, (i) => i / (n - 1));

Paint _fill(int argb, [double opacity = 1]) => Paint()..color = Color(argb).withValues(alpha: opacity);

Paint _stroke(int argb, double width, [double opacity = 1]) => Paint()
  ..color = Color(argb).withValues(alpha: opacity)
  ..style = PaintingStyle.stroke
  ..strokeWidth = width
  ..strokeCap = StrokeCap.round
  ..strokeJoin = StrokeJoin.round;

/// Draws [draw] (in a -50..50 view box) centred at [centre], [size] pixels across, turned [degrees].
void _prop(Canvas canvas, Offset centre, double size, void Function() draw, {double degrees = 0, double scale = 1}) {
  canvas.save();
  canvas.translate(centre.dx, centre.dy);
  canvas.rotate(degrees * math.pi / 180);
  canvas.scale(size / 100 * scale);
  draw();
  canvas.restore();
}

/// ढुङ्गा: a stone thrown from the toggle into the top corner. It cracks the screen there and the new
/// theme breaks through from the crack, while the stone drops away.
class Dhunga extends ThemeTransition {
  const Dhunga() : super('dhunga');

  @override
  Duration get duration => const Duration(milliseconds: 1400);

  static final Path _stone = svgPath('M-30 6C-34-12-18-30 2-31C22-32 34-16 33 2C32 20 18 31-2 30C-20 29-27 22-30 6Z');
  static final Path _shine = svgPath('M-18-16C-10-25 6-26 14-20C4-19-8-13-14-4Z');
  static final Path _shade = svgPath('M8 24C18 20 26 12 28 2C30 14 22 24 8 24Z');
  static final List<Path> _cracks = [
    svgPath('M0 0L-14 9L-22 26L-38 33'),
    svgPath('M0 0L12 14L14 31'),
    svgPath('M0 0L-18-6L-36-4L-46-12'),
    svgPath('M0 0L-6 -16L2 -30'),
    svgPath('M0 0L18 -4L30 6'),
  ];

  static const _throw = Cubic(0.35, 0.1, 0.6, 1);
  static const _fall = Cubic(0.5, 0, 0.9, 0.6);

  @override
  void paint(Canvas canvas, ThemeTransitionFrame frame) {
    final ms = frame.msOf(this);
    final size = frame.size;
    final from = frame.origin;
    final hit = Offset(size.width - 64, 64);

    // The old screen shakes at the hit, then the new theme opens from the crack.
    final shake = _span(ms, 520, 280);
    final offsets = _even(5);
    final shift = shake > 0 && shake < 1
        ? Offset(_keys(shake, offsets, [0, -7, 6, -3, 0]), _keys(shake, offsets, [0, 5, -4, 2, 0]))
        : Offset.zero;
    final open = _ease.transform(_span(ms, 580, 800));
    frame.drawOld(
      canvas,
      shift: shift,
      except:
          open > 0 ? (Path()..addOval(Rect.fromCircle(center: hit, radius: farthestCorner(size, hit) * open))) : null,
    );

    // The crack, drawn out fast from the hit, then fading.
    if (ms >= 520) {
      final drawn = Curves.easeOut.transform(_span(ms, 520, 160));
      final opacity = 1 - _span(ms, 870, 500);
      if (opacity > 0) {
        _prop(canvas, hit, 140 * 1.6, () {
          final paint = _stroke(0xFF9AA0AB, 2.2, opacity);
          for (final crack in _cracks) {
            for (final metric in crack.computeMetrics()) {
              canvas.drawPath(metric.extractPath(0, metric.length * drawn), paint);
            }
          }
        });
      }
    }

    // The stone: an arc from the toggle to the corner, spinning, then a drop off the bottom.
    Offset at;
    double degrees;
    double scale;
    if (ms < 520) {
      final t = _throw.transform(ms / 520);
      final arc = math.min(220.0, size.height * 0.3);
      at = Offset(from.dx + (hit.dx - from.dx) * t, from.dy + (hit.dy - from.dy) * t - arc * 4 * t * (1 - t));
      degrees = t * 540;
      scale = 1 - t * 0.25;
    } else {
      final u = _span(ms, 520, 700);
      if (u >= 1) return;
      final t = _fall.transform(u);
      at = Offset.lerp(hit, Offset(hit.dx - 40, size.height + 110), t)!;
      degrees = 540 + 220 * t;
      scale = 0.75;
    }
    _prop(
      canvas,
      at,
      60,
      () {
        canvas.drawPath(_stone, _fill(0xFF7D838F));
        canvas.drawPath(_shine, _fill(0xFFA9AEB8));
        canvas.drawPath(_shade, _fill(0xFF5F6570));
      },
      degrees: degrees,
      scale: scale,
    );
  }
}

/// घण्टी: a temple bell drops in over the toggle and rings; each ring sends the new theme further.
class Ghanti extends ThemeTransition {
  const Ghanti() : super('ghanti');

  @override
  Duration get duration => const Duration(milliseconds: 1580);

  static final Path _cap = svgPath('M-6-34H6V-28H-6Z');
  static final Path _body = svgPath('M0-30C-17-30-24-16-25 2C-26 18-30 24-38 30H38C30 24 26 18 25 2C24-16 17-30 0-30Z');
  static final Path _lip = svgPath('M-36 27H36V33H-36Z');

  @override
  void paint(Canvas canvas, ThemeTransitionFrame frame) {
    final ms = frame.msOf(this);
    final from = frame.origin;
    const size = 92.0;
    final top = math.max(from.dy - 160, 8.0);
    final mouth = Offset(from.dx, top + size * 0.82);

    // Each ring sends the new theme further, from the bell's mouth.
    final far = farthestCorner(frame.size, mouth);
    final open = const Cubic(0.3, 0.7, 0.4, 1).transform(_span(ms, 280, 1000));
    final radius = _keys(open, const [0, 0.5, 1], [0, far * 0.35, far]);
    frame.drawOld(
      canvas,
      except: open > 0 ? (Path()..addOval(Rect.fromCircle(center: mouth, radius: radius))) : null,
    );

    // Three rings, one at each of the first swings.
    for (final delay in const [300.0, 620.0, 900.0]) {
      final u = _span(ms, delay, 900);
      if (u <= 0 || u >= 1) continue;
      final grow = Curves.easeOut.transform(u);
      final scale = 0.4 + (5 - 0.4) * grow;
      canvas.drawCircle(mouth, 16 * scale, _stroke(0xFFD4A82A, 1.6 * scale, 0.8 * (1 - grow)));
    }

    // The bell drops in, swings from its top, and lifts away.
    final drop = -140 * (1 - _ease.transform(_span(ms, 0, 260)));
    final swing = Curves.easeInOut.transform(_span(ms, 220, 1100));
    final angle = _keys(swing, _even(7), const [0, 26, -20, 14, -9, 5, 0]);
    final leave = _span(ms, 1320, 260);
    final opacity = 1 - leave;
    if (opacity <= 0) return;
    canvas.save();
    canvas.translate(from.dx, top + drop - 30 * leave);
    canvas.rotate(angle * math.pi / 180);
    canvas.scale(size / 100);
    canvas.translate(0, 50);
    canvas.drawLine(
      const Offset(0, -50),
      const Offset(0, -38),
      _stroke(0xFF8A6A12, 4, opacity)..strokeCap = StrokeCap.butt,
    );
    canvas.drawCircle(const Offset(0, -40), 5, _stroke(0xFF8A6A12, 3, opacity));
    canvas.drawPath(_cap, _fill(0xFF9A7B17, opacity));
    canvas.drawPath(_body, _fill(0xFFD4A82A, opacity));
    canvas.drawPath(_lip, _fill(0xFF9A7B17, opacity));
    canvas.drawLine(
      const Offset(-24, 6),
      const Offset(24, 6),
      _stroke(0xFF9A7B17, 3, opacity)..strokeCap = StrokeCap.butt,
    );
    canvas.drawCircle(const Offset(0, 38), 6, _fill(0xFF8A6A12, opacity));
    canvas.restore();
  }
}

/// बत्ती गयो: load-shedding. The lights flicker and go out, and come back in the other theme.
class Batti extends ThemeTransition {
  const Batti() : super('batti');

  @override
  Duration get duration => const Duration(milliseconds: 1500);

  @override
  void paint(Canvas canvas, ThemeTransitionFrame frame) {
    final u = frame.t;
    final brightness = _keys(u, const [0, 0.08, 0.14, 0.24, 0.32], const [1, 0.2, 0.95, 0.1, 0]);
    final lightsBack = _keys(u, const [0, 0.66, 0.72, 0.77, 0.86], const [0, 0, 1, 0.25, 1]);
    frame.drawOld(canvas, brightness: brightness, opacity: 1 - lightsBack);

    final words = _keys(u, const [0, 0.3, 0.38, 0.58, 0.66], const [0, 0, 1, 1, 0]);
    if (words <= 0) return;
    final text = TextPainter(
      text: TextSpan(
        text: 'बत्ती गयो',
        locale: const Locale('ne'),
        style: TextStyle(
          color: const Color(0xFFF5C542).withValues(alpha: words),
          fontSize: (frame.size.width * 0.07).clamp(40.0, 72.0),
          fontWeight: FontWeight.w600,
        ),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    text.paint(canvas, frame.size.center(Offset.zero) - Offset(text.width / 2, text.height / 2));
    text.dispose();
  }
}

/// चङ्गा: a Dashain kite in the flag's colours flies across, and the new theme follows it.
class Changa extends ThemeTransition {
  const Changa() : super('changa');

  @override
  Duration get duration => const Duration(milliseconds: 1300);

  static final Path _kite = svgPath('M0-44L30 0L0 44L-30 0Z');
  static final Path _spars = svgPath('M0-44V44M-30 0H30');
  static final Path _tail = svgPath('M0 44C-6 58 8 66 0 80C-6 92 6 98 2 110');
  static final Path _bows = svgPath('M-6 62L0 58L6 62L0 66Z M-5 86L1 82L7 86L1 90Z');

  @override
  void paint(Canvas canvas, ThemeTransitionFrame frame) {
    final t = frame.t;
    final w = frame.size.width;
    final h = frame.size.height;
    const size = 96.0;
    // A straight line from the bottom left to the top right, with a little wind in it.
    final start = Offset(-size, h + size);
    final end = Offset(w + size, -size);
    final line = end - start;
    final d = line / line.distance;
    final n = Offset(-d.dy, d.dx);
    final far = math.sqrt(w * w + h * h) * 2;

    // The new theme is everything behind the kite: a half-plane whose edge crosses its line.
    final k = Offset.lerp(start, end, t)!;
    final behind = Path()..addPolygon([k + n * far, k - n * far, k - n * far - d * far, k + n * far - d * far], true);
    frame.drawOld(canvas, except: behind);

    final sway = math.sin(t * math.pi * 3) * 22;
    final at = k + Offset(sway, sway * 0.5);
    _prop(canvas, at, size, () {
      canvas.drawPath(_kite, _fill(0xFFDC143C));
      canvas.drawPath(_kite, _stroke(0xFF003893, 4));
      canvas.drawPath(_spars, _stroke(0xFF003893, 1.5, 0.5)..strokeCap = StrokeCap.butt);
      canvas.drawPath(_tail, _stroke(0xFF003893, 2)..strokeCap = StrokeCap.butt);
      canvas.drawPath(_bows, _fill(0xFFDC143C));
    }, degrees: 30 + math.sin(t * 9) * 12);
  }
}
