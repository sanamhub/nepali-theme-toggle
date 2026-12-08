import { afterEach, describe, expect, test } from "bun:test";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { getThemeController } from "../src/index.ts";
import { NepaliThemeToggle, ThemeScript, useTheme } from "../src/react.ts";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  for (const key of ["rc1", "rc2"]) getThemeController({ storageKey: key }).destroy();
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.removeAttribute("style");
  document.body.innerHTML = "";
});

// Renders useTheme's state and keeps its setters for the test.
let api: ReturnType<typeof useTheme> | undefined;
function Probe() {
  api = useTheme({ storageKey: "rc2" });
  return createElement("output", null, `${api.preference} ${api.theme}`);
}

async function mount(element: ReturnType<typeof createElement>) {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  await act(async () => root.render(element));
  return { container, root };
}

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

  test("on the client it defines the element, drops the placeholder box and reports changes", async () => {
    const seen: string[] = [];
    const { container, root } = await mount(
      createElement(NepaliThemeToggle, { storageKey: "rc1", onThemeChange: (state) => seen.push(state.resolved) }),
    );
    await act(async () => {
      await customElements.whenDefined("nepali-theme-toggle");
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    const element = container.querySelector("nepali-theme-toggle") as HTMLElement & { toggle(): Promise<void> };
    expect(element.style.inlineSize).toBe("");
    await act(async () => element.toggle());
    expect(seen).toContain("dark");
    await act(async () => root.unmount());
  });

  test("useTheme reads and sets the theme", async () => {
    const { container, root } = await mount(createElement(Probe));
    expect(container.textContent).toBe("system light");
    await act(async () => api?.setTheme("dark"));
    expect(container.textContent).toBe("dark dark");
    await act(async () => api?.toggleTheme());
    expect(container.textContent).toBe("light light");
    await act(async () => root.unmount());
  });
});
