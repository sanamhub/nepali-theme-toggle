# ADR-0002: Adopted stylesheets, so a strict CSP does not block the toggle

- Status: accepted
- Date: 2026-12-08
- Amends: the CSP consequence in [ADR-0001](0001-web-component-core.md)

## Context

ADR-0001 put the toggle's CSS in a `<style>` inside each shadow root, and the page transitions in a
`<style>` appended to `<head>`. A `style-src` without `'unsafe-inline'` blocks both, and the
package offered no nonce for them. ADR-0001 also said the custom properties set on `<html>` need
`'unsafe-inline'`; they do not, because the element sets them through the CSSOM
(`style.setProperty`), which CSP does not restrict.

## Decision

- The element's CSS is one `CSSStyleSheet`, shared by every toggle's shadow root through
  `adoptedStyleSheets`. The transitions' CSS is adopted by the document the same way.
- Where a stylesheet cannot be constructed, the element falls back to a `<style>` element.
- A server-rendered toggle (`renderToggle`) still needs a `<style>` in its declarative shadow root,
  since a declarative root cannot adopt a stylesheet. `renderToggle({ nonce })` puts a nonce on it.
- The head script is inline by design and takes a nonce, as before.

## Consequences

- With client rendering, a strict `style-src` needs nothing for the toggle; with server rendering,
  it needs the nonce passed to `renderToggle`.
- Adopted stylesheets are Baseline 2023, which matches the rest of what the element needs
  (`color-mix()`, `:dir()`), so the supported browsers do not change.
- One stylesheet object for all toggles: the CSS is parsed once per page, however many toggles it has.
