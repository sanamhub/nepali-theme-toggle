import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  defineNepaliThemeToggle,
  flagOutline,
  keyframes,
  renderToggle,
  shadowHtml,
  ThemeController,
  themeScript,
} from "../src/index.ts";

const root = document.documentElement;

function reset() {
  localStorage.clear();
  root.removeAttribute("data-theme");
  root.removeAttribute("data-mode");
  root.className = "";
  root.removeAttribute("style");
  document.body.innerHTML = "";
}

beforeEach(reset);
afterEach(reset);

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("ThemeController", () => {
  test("starts from the system setting when nothing is stored", () => {
    const controller = new ThemeController({ storageKey: "t1" });
    expect(controller.preference).toBe("system");
    expect(controller.resolved).toBe("light");
    expect(root.getAttribute("data-theme")).toBe("light");
    expect(root.style.getPropertyValue("--ntt-on")).toBe("0");
    expect(root.style.getPropertyValue("--ntt-pick")).toBe("1");
  });

  test("reads the stored preference", () => {
    localStorage.setItem("t2", "dark");
    const controller = new ThemeController({ storageKey: "t2" });
    expect(controller.state).toEqual({ preference: "dark", resolved: "dark" });
    expect(root.style.colorScheme).toBe("dark");
  });

  test("ignores a stored value it does not know", () => {
    localStorage.setItem("t3", "sepia");
    expect(new ThemeController({ storageKey: "t3" }).preference).toBe("system");
  });

  test("set stores, applies and notifies", () => {
    const controller = new ThemeController({ storageKey: "t4" });
    const seen: string[] = [];
    const stop = controller.subscribe((state) => seen.push(`${state.preference}/${state.resolved}`));
    controller.set("dark");
    controller.toggle();
    stop();
    controller.set("system");
    expect(seen).toEqual(["dark/dark", "light/light"]);
    expect(localStorage.getItem("t4")).toBe("system");
    expect(root.style.getPropertyValue("--ntt-on")).toBe("0");
  });

  test("the class attribute adds dark or light", () => {
    const controller = new ThemeController({ storageKey: "t5", attribute: "class" });
    controller.set("dark");
    expect(root.classList.contains("dark")).toBe(true);
    expect(root.classList.contains("light")).toBe(false);
    controller.set("light");
    expect(root.className).toBe("light");
  });

  test("a custom data attribute", () => {
    new ThemeController({ storageKey: "t6", attribute: "data-mode" }).set("dark");
    expect(root.getAttribute("data-mode")).toBe("dark");
    expect(root.hasAttribute("data-theme")).toBe(false);
  });

  test("follows another tab through the storage event", () => {
    const controller = new ThemeController({ storageKey: "t7" });
    window.dispatchEvent(new StorageEvent("storage", { key: "t7", newValue: "dark" }));
    expect(controller.resolved).toBe("dark");
    window.dispatchEvent(new StorageEvent("storage", { key: "other", newValue: "light" }));
    expect(controller.resolved).toBe("dark");
  });

  test("follows another script that changes the page", async () => {
    const controller = new ThemeController({ storageKey: "t8" });
    await tick();
    root.setAttribute("data-theme", "dark");
    await tick();
    expect(controller.resolved).toBe("dark");
  });

  test("starts from what the page shows when nothing is stored", () => {
    root.setAttribute("data-theme", "dark");
    expect(new ThemeController({ storageKey: "t9" }).preference).toBe("dark");
  });
});

describe("themeScript", () => {
  test("applies the stored theme before anything else runs", () => {
    localStorage.setItem("theme", "dark");
    new Function(themeScript())();
    expect(root.getAttribute("data-theme")).toBe("dark");
    expect(root.style.getPropertyValue("--ntt-on")).toBe("1");
    expect(root.style.getPropertyValue("--ntt-pick")).toBe("2");
  });

  test("honours the options", () => {
    localStorage.setItem("site-theme", "dark");
    new Function(themeScript({ storageKey: "site-theme", attribute: "class", colorScheme: false }))();
    expect(root.className).toBe("dark");
    expect(root.style.colorScheme).toBe("");
  });

  test("falls back to the default preference", () => {
    new Function(themeScript({ defaultPreference: "dark" }))();
    expect(root.getAttribute("data-theme")).toBe("dark");
  });

  test("quotes option values safely", () => {
    const source = themeScript({ storageKey: '"</script><script>alert(1)//' });
    expect(source).not.toContain("</script>");
    expect(() => new Function(source)).not.toThrow();
  });
});

describe("template", () => {
  test("each variant has an accessible control", () => {
    expect(shadowHtml("switch")).toContain('role="switch"');
    expect(shadowHtml("button")).toContain('aria-label="Dark theme"');
    expect(shadowHtml("flag")).toContain('role="switch"');
    const segmented = shadowHtml("segmented", { light: "उज्यालो" });
    expect(segmented).toContain('role="radiogroup"');
    expect(segmented.match(/role="radio"/g)?.length).toBe(3);
    expect(segmented).toContain('aria-label="उज्यालो"');
  });

  test("renderToggle writes a declarative shadow root and escapes attributes", () => {
    const html = renderToggle({ variant: "flag", size: "lg", label: 'Say "dark"', attributes: { class: "a" } });
    expect(
      html.startsWith('<nepali-theme-toggle variant="flag" size="lg" label="Say &quot;dark&quot;" class="a">'),
    ).toBe(true);
    expect(html).toContain('<template shadowrootmode="open">');
    expect(html).toContain('aria-label="Say &quot;dark&quot;"');
  });
});

describe("<nepali-theme-toggle>", () => {
  defineNepaliThemeToggle();

  test("clicking the switch toggles the theme and reports it", async () => {
    const element = document.createElement("nepali-theme-toggle");
    element.setAttribute("storage-key", "e1");
    element.setAttribute("transition", "none");
    document.body.append(element);
    const control = element.shadowRoot?.querySelector<HTMLElement>('[role="switch"]');
    expect(control?.getAttribute("aria-checked")).toBe("false");
    const changes: string[] = [];
    element.addEventListener("themechange", (event) => changes.push(event.detail.resolved));
    control?.click();
    await tick();
    expect(root.getAttribute("data-theme")).toBe("dark");
    expect(control?.getAttribute("aria-checked")).toBe("true");
    expect(element.hasAttribute("data-dark")).toBe(true);
    expect(changes).toEqual(["dark"]);
    expect(localStorage.getItem("e1")).toBe("dark");
  });

  test("toggles with the same key stay in step", async () => {
    document.body.innerHTML =
      '<nepali-theme-toggle storage-key="e2" transition="none"></nepali-theme-toggle><nepali-theme-toggle storage-key="e2" variant="button"></nepali-theme-toggle>';
    const [first, second] = Array.from(document.querySelectorAll("nepali-theme-toggle"));
    await first?.toggle();
    expect(second?.shadowRoot?.querySelector('[role="switch"]')?.getAttribute("aria-checked")).toBe("true");
  });

  test("the segmented variant is a radio group with arrow keys", async () => {
    document.body.innerHTML = '<nepali-theme-toggle storage-key="e3" variant="segmented"></nepali-theme-toggle>';
    const element = document.querySelector("nepali-theme-toggle");
    const radios = Array.from(element?.shadowRoot?.querySelectorAll<HTMLElement>('[role="radio"]') ?? []);
    expect(radios.map((radio) => radio.getAttribute("aria-checked"))).toEqual(["false", "true", "false"]);
    expect(radios[1]?.tabIndex).toBe(0);
    radios[1]?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await tick();
    expect(element?.preference).toBe("dark");
    expect(radios[2]?.getAttribute("aria-checked")).toBe("true");
    radios[2]?.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    await tick();
    expect(element?.preference).toBe("light");
  });

  test("changing the variant redraws", () => {
    document.body.innerHTML = '<nepali-theme-toggle storage-key="e4"></nepali-theme-toggle>';
    const element = document.querySelector("nepali-theme-toggle");
    element?.setAttribute("variant", "flag");
    expect(element?.shadowRoot?.querySelector(".flag")).not.toBeNull();
    expect(element?.variant).toBe("flag");
    element?.setAttribute("variant", "nonsense");
    expect(element?.variant).toBe("switch");
  });
});

describe("transition keyframes", () => {
  test("the circle reaches the farthest corner", () => {
    const [from, to] = keyframes("circle", { origin: { x: 0, y: 0 } });
    expect(from).toBe("circle(0px at 0px 0px)");
    expect(to).toBe(`circle(${Math.hypot(window.innerWidth, window.innerHeight)}px at 0px 0px)`);
  });

  test("the sunrise runs up for light and down for dark", () => {
    expect(keyframes("sunrise", { to: "light" })[0]).toBe("inset(100% 0 0 0)");
    expect(keyframes("sunrise", { to: "dark" })[0]).toBe("inset(0 0 100% 0)");
  });

  test("the flag keeps its five points and ends covering the page", () => {
    const frames = keyframes("flag", { origin: { x: 10, y: 10 } });
    expect(frames).toHaveLength(3);
    for (const frame of frames) expect(frame.match(/px \S+px/g)?.length).toBe(flagOutline.length);
    const w = window.innerWidth;
    const h = window.innerHeight;
    expect(frames[2]).toBe(
      `polygon(-2.0px ${(h + 2).toFixed(1)}px, ${(w + 2).toFixed(1)}px ${(h + 2).toFixed(1)}px, ${(w + 2).toFixed(1)}px ${(h / 2).toFixed(1)}px, ${(w + 2).toFixed(1)}px -2.0px, -2.0px -2.0px)`,
    );
  });
});
