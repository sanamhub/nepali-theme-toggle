# ADR-0004: Markdown for agents at every page URL

- Status: accepted
- Date: 2026-12-11

## Context

The site already publishes a Markdown copy of each page (`/index.md`, `/react.md`, `/api.md`) and
`llms.txt`, but agents that ask a page's own URL for Markdown (`Accept: text/markdown`) got HTML,
and their 404s were HTML too. Agent-readiness checks treat Markdown at the page URL, with
`Vary: Accept`, as the expected behaviour. The site was static files served by a Worker with no
code of its own, so the response could not depend on the request's headers.

## Decision

- A small Worker (`site/worker`) runs before the static files for page paths only; files with an
  extension and the hashed `/_astro/` and `/r/` assets still skip it (`run_worker_first` in
  `site/wrangler.jsonc`).
- When `text/markdown` is accepted at least as strongly as `text/html` (wildcards count for
  neither), a page answers with its existing Markdown copy and `Content-Type: text/markdown`; an
  unknown path answers 404 with a short Markdown body that links to the home page, the API
  reference, `llms.txt` and the sitemap. Browsers get the same HTML as before.
- Every page response carries `Vary: Accept`.
- `public/_headers` does not apply to responses a Worker returns, so the Worker sets the same
  headers itself; a test fails if the two lists differ.

## Consequences

- Page requests now run a Worker. It only reads the request and fetches the asset binding, within
  the free plan's limits for this traffic.
- The Markdown copies stay the single source for agents; the Worker adds no content of its own
  apart from the 404 text.
- A new page needs a Markdown copy at `/<slug>.md` for its URL to answer agents.
