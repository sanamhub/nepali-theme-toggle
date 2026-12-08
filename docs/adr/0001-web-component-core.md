# ADR-0001: A web component at the core, framework builds around it

- Status: accepted
- Date: 2026-12-08

## Context

The toggle started inside nepdate.com as an Astro component. Making it usable on any Nepali
website means React, Vue, Svelte, Angular, Astro and plain HTML at least, and shadcn/ui projects
expect to copy source into their own tree rather than install a package.

## Decision

- The core is one custom element, `<nepali-theme-toggle>`, with its markup and styles in a shadow
  root, and a framework-free `ThemeController` beside it. Every framework can render a custom
  element; none of them needs a wrapper to use it.
- The knob's position comes from custom properties on `<html>` (`--ntt-on`, `--ntt-pick`) that the
  head script and the controller set. They inherit into every shadow root, so a toggle rendered on
  the server (declarative shadow DOM) is in the right position before its script runs.
- React gets thin bindings (`nepali-theme-toggle/react`) for the head script, a hook and a
  component that holds the element's space before it is defined.
- shadcn/ui gets a separate React and Tailwind implementation on next-themes, published as a
  registry item from the site, because that ecosystem copies source and already manages the theme.

## Consequences

- One behaviour to test for every framework but shadcn/ui; the registry item is a second
  implementation of the same design and has to be kept in step by hand.
- Page transitions use view transitions and fall back to an instant change, so there is no
  animation code to maintain for older browsers.
- The element writes inline styles on `<html>`; a strict style-src CSP needs `'unsafe-inline'` for
  style attributes, or a nonce for the head script.
