import 'package:flutter/widgets.dart';

/// How the knob looks while the theme is dark.
enum ToggleNight {
  /// The flag's bright crimson and white, day and night.
  bright,

  /// A deep crimson knob and a softer emblem while dark, for dark screens where the bright crimson
  /// stands out too much. The `flag` variant always keeps the flag's colours.
  dim,
}

/// The toggle's colours. Set them on one toggle with its `colors` argument, or for every toggle
/// below a [NepaliThemeToggleTheme]. Any colour left null keeps its default.
@immutable
class NepaliThemeToggleColors {
  const NepaliThemeToggleColors({
    this.crimson,
    this.blue,
    this.emblem,
    this.crimsonNight,
    this.emblemNight,
    this.track,
    this.border,
    this.borderHover,
    this.ring,
  });

  /// The knob and the flag's cloth. Default `#DC143C`.
  final Color? crimson;

  /// The disc's rim and the flag's border. Default `#003893`.
  final Color? blue;

  /// The sun and the moon. Default white.
  final Color? emblem;

  /// The knob while dark. Default [crimson], or `#7A1129` with [ToggleNight.dim].
  final Color? crimsonNight;

  /// The emblem on the knob while dark. Default [emblem], or `#F3E4E7` with [ToggleNight.dim].
  final Color? emblemNight;

  /// The switch's and the segmented control's track. Default the icon colour at 8%.
  final Color? track;

  /// The track's border. Default the icon colour at 22%.
  final Color? border;

  /// The track's border under the pointer. Default the icon colour at 45%.
  final Color? borderHover;

  /// The keyboard focus ring. Default the icon colour.
  final Color? ring;

  static const Color defaultCrimson = Color(0xFFDC143C);
  static const Color defaultBlue = Color(0xFF003893);
  static const Color defaultEmblem = Color(0xFFFFFFFF);
  static const Color dimCrimson = Color(0xFF7A1129);
  static const Color dimEmblem = Color(0xFFF3E4E7);

  /// A copy with the given colours replaced.
  NepaliThemeToggleColors copyWith({
    Color? crimson,
    Color? blue,
    Color? emblem,
    Color? crimsonNight,
    Color? emblemNight,
    Color? track,
    Color? border,
    Color? borderHover,
    Color? ring,
  }) =>
      NepaliThemeToggleColors(
        crimson: crimson ?? this.crimson,
        blue: blue ?? this.blue,
        emblem: emblem ?? this.emblem,
        crimsonNight: crimsonNight ?? this.crimsonNight,
        emblemNight: emblemNight ?? this.emblemNight,
        track: track ?? this.track,
        border: border ?? this.border,
        borderHover: borderHover ?? this.borderHover,
        ring: ring ?? this.ring,
      );

  /// This set's colours, with [other]'s where this one has none.
  NepaliThemeToggleColors merge(NepaliThemeToggleColors? other) => other == null
      ? this
      : NepaliThemeToggleColors(
          crimson: crimson ?? other.crimson,
          blue: blue ?? other.blue,
          emblem: emblem ?? other.emblem,
          crimsonNight: crimsonNight ?? other.crimsonNight,
          emblemNight: emblemNight ?? other.emblemNight,
          track: track ?? other.track,
          border: border ?? other.border,
          borderHover: borderHover ?? other.borderHover,
          ring: ring ?? other.ring,
        );

  /// Every colour filled in: from this set, then the defaults for [night], then [foreground] (the
  /// icon colour) for the track, border and ring.
  ResolvedToggleColors resolve({required ToggleNight night, required Color foreground}) {
    final crimson = this.crimson ?? defaultCrimson;
    final emblem = this.emblem ?? defaultEmblem;
    final dim = night == ToggleNight.dim;
    return ResolvedToggleColors(
      crimson: crimson,
      blue: blue ?? defaultBlue,
      emblem: emblem,
      crimsonNight: crimsonNight ?? (dim ? dimCrimson : crimson),
      emblemNight: emblemNight ?? (dim ? dimEmblem : emblem),
      track: track ?? foreground.withValues(alpha: foreground.a * 0.08),
      border: border ?? foreground.withValues(alpha: foreground.a * 0.22),
      borderHover: borderHover ?? foreground.withValues(alpha: foreground.a * 0.45),
      ring: ring ?? foreground,
      foreground: foreground,
    );
  }
}

/// A toggle's colours with nothing left to look up.
@immutable
class ResolvedToggleColors {
  const ResolvedToggleColors({
    required this.crimson,
    required this.blue,
    required this.emblem,
    required this.crimsonNight,
    required this.emblemNight,
    required this.track,
    required this.border,
    required this.borderHover,
    required this.ring,
    required this.foreground,
  });

  final Color crimson;
  final Color blue;
  final Color emblem;
  final Color crimsonNight;
  final Color emblemNight;
  final Color track;
  final Color border;
  final Color borderHover;
  final Color ring;
  final Color foreground;

  /// The knob at [on] (0 light, 1 dark).
  Color knob(double on) => Color.lerp(crimson, crimsonNight, on)!;

  /// The emblem on the knob at [on].
  Color mark(double on) => Color.lerp(emblem, emblemNight, on)!;

  @override
  bool operator ==(Object other) =>
      other is ResolvedToggleColors &&
      other.crimson == crimson &&
      other.blue == blue &&
      other.emblem == emblem &&
      other.crimsonNight == crimsonNight &&
      other.emblemNight == emblemNight &&
      other.track == track &&
      other.border == border &&
      other.borderHover == borderHover &&
      other.ring == ring &&
      other.foreground == foreground;

  @override
  int get hashCode =>
      Object.hash(crimson, blue, emblem, crimsonNight, emblemNight, track, border, borderHover, ring, foreground);
}

/// Colours for every [NepaliThemeToggle] below it, under their own `colors`.
class NepaliThemeToggleTheme extends InheritedWidget {
  const NepaliThemeToggleTheme({super.key, required this.colors, required super.child});

  final NepaliThemeToggleColors colors;

  /// The nearest colours above [context], or null.
  static NepaliThemeToggleColors? maybeOf(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<NepaliThemeToggleTheme>()?.colors;

  @override
  bool updateShouldNotify(NepaliThemeToggleTheme oldWidget) => !identical(colors, oldWidget.colors);
}
