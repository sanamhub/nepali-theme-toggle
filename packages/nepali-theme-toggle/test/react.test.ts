import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { NepaliThemeToggle, ThemeScript } from "../src/react.ts";

describe("React bindings", () => {
  test("NepaliThemeToggle renders the element with its attributes and holds its box", () => {
    const html = renderToString(createElement(NepaliThemeToggle, { variant: "flag", size: "lg", storageKey: "r1" }));
    expect(html).toContain("<nepali-theme-toggle");
    expect(html).toContain('variant="flag"');
    expect(html).toContain('storage-key="r1"');
    expect(html).toContain("font-size:var(--ntt-size, 2.5rem)");
    expect(html).toContain("block-size:1.3em");
  });

  test("ThemeScript renders inert in the browser, so it is not run twice", () => {
    const html = renderToString(createElement(ThemeScript, { storageKey: "r2", nonce: "n" }));
    expect(html).toContain('type="text/plain"');
    expect(html).toContain('nonce="n"');
    expect(html).toContain('"r2"');
  });
});
