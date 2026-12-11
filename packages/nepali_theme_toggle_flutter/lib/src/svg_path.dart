import 'dart:ui';

final RegExp _token = RegExp(r'[MLHVCZ]|-?(?:\d+\.?\d*|\.\d+)');

/// A [Path] from SVG path data with absolute M, L, H, V, C and Z commands, the subset the
/// transitions' props are drawn with.
Path svgPath(String data) {
  final tokens = _token.allMatches(data).map((m) => m[0]!).toList();
  final path = Path();
  var i = 0;
  var command = '';
  var x = 0.0;
  var y = 0.0;
  double take() => double.parse(tokens[i++]);
  while (i < tokens.length) {
    if (RegExp('[MLHVCZ]').hasMatch(tokens[i])) command = tokens[i++];
    switch (command) {
      case 'M':
        x = take();
        y = take();
        path.moveTo(x, y);
        command = 'L';
      case 'L':
        x = take();
        y = take();
        path.lineTo(x, y);
      case 'H':
        x = take();
        path.lineTo(x, y);
      case 'V':
        y = take();
        path.lineTo(x, y);
      case 'C':
        final x1 = take(), y1 = take(), x2 = take(), y2 = take();
        x = take();
        y = take();
        path.cubicTo(x1, y1, x2, y2, x, y);
      case 'Z':
        path.close();
        command = '';
      default:
        throw FormatException('Unsupported path data', data, i);
    }
  }
  return path;
}
