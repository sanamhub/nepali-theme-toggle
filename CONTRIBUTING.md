# Contributing

Issues and pull requests are welcome. For anything bigger than a fix, open an issue first so we can
agree on the shape before you write it.

1. `bun install`, then `bun run test`, `bun run lint` and `bun run typecheck` before you push.
2. Keep the element free of dependencies, and keep every variant accessible: a real switch or radio
   group, keyboard, forced colours, reduced motion.
3. The emblems follow Schedule 1 of the Constitution of Nepal. Changes to their geometry need a
   reference to the construction.
4. Changes to the site: `bun run build`, then `bun run --cwd site lighthouse` must keep every
   category at 100.
5. Use [Conventional Commits](https://www.conventionalcommits.org/) and add a line to
   `CHANGELOG.md` under Unreleased for anything a user of the package would notice.
