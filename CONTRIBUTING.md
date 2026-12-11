# Contributing

Issues and pull requests are welcome. For anything bigger than a fix, open an issue first so we can
agree on the shape before you write it.

1. `bun install`, then `bun run test`, `bun run lint` and `bun run typecheck` before you push.
2. Keep the element free of dependencies, and keep every variant accessible: a real switch or radio
   group, keyboard, forced colours, reduced motion.
3. The emblems follow Schedule 1 of the Constitution of Nepal. Changes to their geometry need a
   reference to the construction.
4. Changes to the site: `bun run build`, then `bun run --cwd site lighthouse` must keep every
   category at 100. A new page needs a Markdown copy at `/<slug>.md`, which the Worker in
   `site/worker` serves to agents that ask for `text/markdown` (ADR-0004); `bun run test` covers it.
5. Use [Conventional Commits](https://www.conventionalcommits.org/) and add a line to
   `CHANGELOG.md` under Unreleased for anything a user of the package would notice.

## Releasing

1. Set the version in `packages/nepali-theme-toggle/package.json` and move the Unreleased notes in
   `CHANGELOG.md` under a `## [X.Y.Z] - YYYY-MM-DD` heading. Merge that to main.
2. Tag the merge commit `vX.Y.Z` on main and push the tag. The `release` workflow checks the tag,
   tests and builds, publishes to npm through trusted publishing (provenance included, no token),
   and opens the GitHub release. A pre-release version goes to the `next` dist-tag.
3. The site deploys from main by itself, and its snippets load `nepali-theme-toggle@1` from
   jsDelivr, so a new 1.x reaches them without a site change.

If a publish fails, fix forward with a new patch version: npm never takes back a version number.

### The Flutter package

1. Set `version` in `packages/nepali_theme_toggle_flutter/pubspec.yaml` and add a `## X.Y.Z -
   YYYY-MM-DD` section to its `CHANGELOG.md`. Merge that to main.
2. Tag the merge commit `flutter-vX.Y.Z` on main and push the tag. The `release-flutter` workflow
   checks the tag, tests, publishes to pub.dev through automated publishing (GitHub's OIDC token,
   no secret), and opens the GitHub release.
3. When the web package's glyphs change, run `bun packages/nepali_theme_toggle_flutter/tool/glyphs.ts`
   and release the Flutter package too; CI fails until the generated file matches.
