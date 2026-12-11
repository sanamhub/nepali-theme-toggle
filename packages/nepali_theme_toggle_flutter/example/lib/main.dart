import 'package:material_ui/material_ui.dart';
import 'package:nepali_theme_toggle/nepali_theme_toggle.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final theme = NepaliThemeController();
  // Read the stored choice before the first frame, so the app opens in it.
  await theme.load();
  runApp(ExampleApp(theme: theme));
}

const _crimson = Color(0xFFDC143C);
const _blue = Color(0xFF003893);

class ExampleApp extends StatelessWidget {
  const ExampleApp({super.key, required this.theme});

  final NepaliThemeController theme;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: theme,
      builder: (context, _) => MaterialApp(
        title: 'nepali_theme_toggle',
        debugShowCheckedModeBanner: false,
        themeMode: ThemeMode.values.byName(theme.value.name),
        theme: ThemeData(colorSchemeSeed: _blue, scaffoldBackgroundColor: const Color(0xFFF3F5FA)),
        darkTheme: ThemeData(
          colorSchemeSeed: _blue,
          brightness: Brightness.dark,
          scaffoldBackgroundColor: const Color(0xFF060D22),
        ),
        builder: (context, child) => NepaliThemeTransitions(controller: theme, child: child!),
        home: ExamplePage(theme: theme),
      ),
    );
  }
}

class ExamplePage extends StatefulWidget {
  const ExamplePage({super.key, required this.theme});

  final NepaliThemeController theme;

  @override
  State<ExamplePage> createState() => _ExamplePageState();
}

class _ExamplePageState extends State<ExamplePage> {
  ToggleNight _night = ToggleNight.bright;
  bool _slow = false;

  void _pick(ThemeTransition transition) => setState(() {
    theme.transition = transition;
    theme.duration = _slow ? transition.duration * 5 : null;
  });

  NepaliThemeController get theme => widget.theme;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(
        title: const Text('nepali_theme_toggle'),
        actions: [
          NepaliThemeToggle(controller: theme, night: _night),
          const SizedBox(width: 16),
        ],
      ),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 640),
          child: ListView(
            padding: const EdgeInsets.all(24),
            children: [
              Text('The sun for light, the moon for dark.', style: text.headlineSmall),
              const SizedBox(height: 8),
              const Text('Every toggle here shares one controller, so they all move together.'),
              const SizedBox(height: 32),
              Wrap(
                spacing: 24,
                runSpacing: 24,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  NepaliThemeToggle(controller: theme, size: 48, night: _night),
                  NepaliThemeToggle.button(controller: theme, size: 48, night: _night),
                  NepaliThemeToggle.segmented(controller: theme, size: 48, night: _night),
                  NepaliThemeToggle.flag(controller: theme, size: 64),
                ],
              ),
              const SizedBox(height: 40),
              Text('How the app turns', style: text.titleMedium),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final transition in ThemeTransition.values)
                    ChoiceChip(
                      label: Text(transition.name),
                      selected: theme.transition == transition,
                      onSelected: (_) => _pick(transition),
                    ),
                ],
              ),
              const SizedBox(height: 8),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: const Text('Slow motion'),
                value: _slow,
                onChanged: (value) {
                  _slow = value;
                  _pick(theme.transition);
                },
              ),
              const SizedBox(height: 24),
              Text('At night', style: text.titleMedium),
              const SizedBox(height: 12),
              SegmentedButton<ToggleNight>(
                segments: const [
                  ButtonSegment(value: ToggleNight.bright, label: Text('Bright')),
                  ButtonSegment(value: ToggleNight.dim, label: Text('Dim')),
                ],
                selected: {_night},
                onSelectionChanged: (value) => setState(() => _night = value.first),
              ),
              const SizedBox(height: 40),
              Text(
                'Drawn to Schedule 1 of the Constitution of Nepal.',
                style: text.bodySmall?.copyWith(color: Theme.of(context).colorScheme.onSurfaceVariant),
              ),
            ],
          ),
        ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        backgroundColor: _crimson,
        foregroundColor: Colors.white,
        onPressed: () => theme.toggle(),
        icon: const Icon(Icons.contrast),
        label: const Text('Switch theme'),
      ),
    );
  }
}
