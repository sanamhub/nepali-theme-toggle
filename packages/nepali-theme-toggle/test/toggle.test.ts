import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { pageTiming } from "../src/element.ts";
import {
  defineNepaliThemeToggle,
  defineTransition,
  isTransition,
  keyframes,
  markupKey,
  renderToggle,
  runTransition,
  STYLES,
  shadowHtml,
  ThemeController,
  themeScript,
  themeScriptTag,
} from "../src/index.ts";

const root = document.documentElement;

// Every controller a test makes, directly or through an element, is destroyed before the next test,
// so no observer from an earlier test writes to <html> again.
const live = new Set<ThemeController>();
const subscribe = ThemeController.prototype.subscribe;
ThemeController.prototype.subscribe = function (this: ThemeController, listener) {
  live.add(this);
  return subscribe.call(this, listener);
};
function make(options?: ConstructorParameters<typeof ThemeController>[0]) {
  const controller = new ThemeController(options);
  live.add(controller);
  return controller;
}

function reset() {
  for (const controller of live) controller.destroy();
  live.clear();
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
    const controller = make({ storageKey: "t1" });
    expect(controller.preference).toBe("system");
    expect(controller.resolved).toBe("light");
    expect(root.getAttribute("data-theme")).toBe("light");
    expect(root.style.getPropertyValue("--ntt-on")).toBe("0");
    expect(root.style.getPropertyValue("--ntt-pick")).toBe("1");
  });

  test("reads the stored preference", () => {
    localStorage.setItem("t2", "dark");
    const controller = make({ storageKey: "t2" });
    expect(controller.state).toEqual({ preference: "dark", resolved: "dark" });
    expect(root.style.colorScheme).toBe("dark");
  });

  test("ignores a stored value it does not know", () => {
    localStorage.setItem("t3", "sepia");
    expect(make({ storageKey: "t3" }).preference).toBe("system");
  });

  test("set stores, applies and notifies", () => {
    const controller = make({ storageKey: "t4" });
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
    const controller = make({ storageKey: "t5", attribute: "class" });
    controller.set("dark");
    expect(root.classList.contains("dark")).toBe(true);
    expect(root.classList.contains("light")).toBe(false);
    controller.set("light");
    expect(root.className).toBe("light");
  });

  test("a custom data attribute", () => {
    make({ storageKey: "t6", attribute: "data-mode" }).set("dark");
    expect(root.getAttribute("data-mode")).toBe("dark");
    expect(root.hasAttribute("data-theme")).toBe(false);
  });

  test("follows another tab through the storage event", () => {
    const controller = make({ storageKey: "t7" });
    window.dispatchEvent(new StorageEvent("storage", { key: "t7", newValue: "dark" }));
    expect(controller.resolved).toBe("dark");
    window.dispatchEvent(new StorageEvent("storage", { key: "other", newValue: "light" }));
    expect(controller.resolved).toBe("dark");
  });

  test("follows another script that changes the page", async () => {
    const controller = make({ storageKey: "t8" });
    await tick();
    root.setAttribute("data-theme", "dark");
    await tick();
    expect(controller.resolved).toBe("dark");
  });

  test("puts the attribute back when another script removes it", async () => {
    make({ storageKey: "t9", attribute: "class" });
    root.className = "";
    await tick();
    expect(root.classList.contains("light")).toBe(true);
  });

  test("destroy stops following the page and other tabs", async () => {
    const controller = make({ storageKey: "t10" });
    const seen: string[] = [];
    controller.subscribe((state) => seen.push(state.resolved));
    controller.destroy();
    root.setAttribute("data-theme", "dark");
    window.dispatchEvent(new StorageEvent("storage", { key: "t10", newValue: "dark" }));
    await tick();
    expect(controller.resolved).toBe("light");
    expect(seen).toEqual([]);
  });

  test("starts from what the page shows when nothing is stored", () => {
    root.setAttribute("data-theme", "dark");
    expect(make({ storageKey: "t9" }).preference).toBe("dark");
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

  test("themeScriptTag wraps the script, with an escaped nonce", () => {
    expect(themeScriptTag()).toBe(`<script>${themeScript()}</script>`);
    expect(themeScriptTag({}, 'a"b')).toStartWith('<script nonce="a&quot;b">');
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
    expect(html).toContain(`data-ntt="${markupKey("flag", { label: 'Say "dark"' }).replace(/"/g, "&quot;")}"`);
  });

  test("renderToggle writes night", () => {
    expect(renderToggle({ night: "dim" }).startsWith('<nepali-theme-toggle night="dim">')).toBe(true);
    expect(renderToggle({}).startsWith("<nepali-theme-toggle>")).toBe(true);
  });

  test("night=dim mixes the knob and emblem toward their night colours by --ntt-on", () => {
    expect(STYLES).toContain(":host([night=dim]){--_crimson-night:var(--ntt-crimson-night,#7a1129)");
    expect(STYLES).toContain("--_knob:color-mix(in oklab,var(--_crimson),var(--_crimson-night) calc(var(--_on)*100%))");
    // Without night=dim the night colours default to the day ones, so nothing changes.
    expect(STYLES).toContain("--_crimson-night:var(--ntt-crimson-night,var(--_crimson))");
    // The flag variant stays the flag.
    expect(STYLES).toContain(".flag .cloth{fill:var(--_crimson)");
  });

  test("renderToggle writes the page transition's timing", () => {
    const html = renderToggle({ transition: "circle", duration: 600, easing: "cubic-bezier(.4, 0, .2, 1)" });
    expect(
      html.startsWith('<nepali-theme-toggle transition="circle" duration="600" easing="cubic-bezier(.4, 0, .2, 1)">'),
    ).toBe(true);
  });

  test("renderToggle puts the nonce on its style", () => {
    expect(renderToggle({ nonce: "abc" })).toContain('<style nonce="abc">');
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

  test("toggles with the same key stay in step, and each reports the change", async () => {
    document.body.innerHTML =
      '<nepali-theme-toggle storage-key="e2" transition="none"></nepali-theme-toggle><nepali-theme-toggle storage-key="e2" variant="button"></nepali-theme-toggle>';
    const [first, second] = Array.from(document.querySelectorAll("nepali-theme-toggle"));
    const reported: string[] = [];
    second?.addEventListener("themechange", (event) => reported.push(event.detail.resolved));
    await first?.toggle();
    expect(second?.shadowRoot?.querySelector('[role="switch"]')?.getAttribute("aria-checked")).toBe("true");
    expect(reported).toEqual(["dark"]);
  });

  test("keeps a shadow root drawn for the same variant and labels", () => {
    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = shadowHtml("button", { label: "Night" });
    const kept = shadow.querySelector("button");
    const element = document.createElement("nepali-theme-toggle");
    element.setAttribute("variant", "button");
    element.setAttribute("label", "Night");
    element.shadowRoot?.replaceChildren(...Array.from(shadow.childNodes));
    document.body.append(element);
    expect(element.shadowRoot?.querySelector("button")).toBe(kept);
  });

  test("uses a custom transition name", () => {
    defineTransition("test-spin", (update) => update());
    expect(isTransition("test-spin")).toBe(true);
    expect(() => defineTransition("fade", () => {})).toThrow();
    const element = document.createElement("nepali-theme-toggle");
    element.setAttribute("transition", "test-spin");
    expect(element.transition).toBe("test-spin");
    element.setAttribute("transition", "unknown");
    expect(element.transition).toBe("fade");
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

  test("the properties reflect to attributes, and the theme reads before connecting", () => {
    const element = document.createElement("nepali-theme-toggle") as HTMLElement & {
      variant: string;
      transition: string;
      preference: string;
      theme: string;
    };
    element.variant = "button";
    element.transition = "circle";
    expect(element.getAttribute("variant")).toBe("button");
    expect(element.getAttribute("transition")).toBe("circle");
    expect(element.preference).toBe("system");
    expect(element.theme).toBe("light");
  });

  test("toggle and set change the theme from script", async () => {
    document.body.innerHTML = '<nepali-theme-toggle storage-key="e5"></nepali-theme-toggle>';
    const element = document.querySelector("nepali-theme-toggle") as HTMLElement & {
      toggle(): Promise<void>;
      set(preference: string): Promise<void>;
      preference: string;
      theme: string;
    };
    await element.toggle();
    expect(element.theme).toBe("dark");
    await element.set("light");
    expect(element.preference).toBe("light");
    expect(root.dataset.theme).toBe("light");
  });

  test("Space picks the focused radio and End moves to the last", async () => {
    document.body.innerHTML = '<nepali-theme-toggle storage-key="e6" variant="segmented"></nepali-theme-toggle>';
    const element = document.querySelector("nepali-theme-toggle") as HTMLElement & { preference: string };
    const radios = Array.from(element.shadowRoot?.querySelectorAll<HTMLElement>('[role="radio"]') ?? []);
    radios[0]?.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    await tick();
    expect(element.preference).toBe("light");
    radios[0]?.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    await tick();
    expect(element.preference).toBe("dark");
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

describe("runTransition", () => {
  test("without view transitions it only runs the update", async () => {
    let calls = 0;
    defineTransition("test-never", () => {
      throw new Error("must not run");
    });
    await runTransition("test-never", () => calls++);
    await runTransition("circle", () => calls++);
    await runTransition("unknown", () => calls++);
    expect(calls).toBe(3);
  });
});

describe("page transition timing", () => {
  test("is the transition's own without attributes or custom properties", () => {
    const element = document.createElement("nepali-theme-toggle");
    document.body.append(element);
    expect(pageTiming(element)).toEqual({ duration: undefined, easing: undefined });
  });

  // The test DOM does not inherit custom properties, so they are set on the element; browsers
  // inherit them from :root as usual.
  test("reads the custom properties, in milliseconds or seconds", () => {
    const element = document.createElement("nepali-theme-toggle");
    element.style.setProperty("--ntt-page-duration", "0.3s");
    element.style.setProperty("--ntt-page-ease", "linear");
    document.body.append(element);
    expect(pageTiming(element)).toEqual({ duration: 300, easing: "linear" });
  });

  test("the attributes win, and a value it cannot read is left out", () => {
    const element = document.createElement("nepali-theme-toggle");
    element.style.setProperty("--ntt-page-duration", "300ms");
    element.setAttribute("duration", "800");
    element.setAttribute("easing", "ease-in-out");
    document.body.append(element);
    expect(pageTiming(element)).toEqual({ duration: 800, easing: "ease-in-out" });
    element.setAttribute("duration", "slow");
    expect(pageTiming(element).duration).toBeUndefined();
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

  test("the flag sweeps in from the hoist, led by its two pennants, and ends covering the page", () => {
    const [from, to] = keyframes("flag");
    const w = window.innerWidth;
    const h = window.innerHeight;
    const points = (frame = "") =>
      (frame.match(/-?[\d.]+px -?[\d.]+px/g) ?? []).map((p) => p.split(" ").map(parseFloat));
    const start = points(from);
    const end = points(to);
    expect(start).toHaveLength(6);
    // Off screen at the start, every point at or left of the viewport's left edge.
    for (const [x] of start) expect(x).toBeLessThanOrEqual(0);
    // At the end the leading edge, pennants included, is past the right edge.
    for (const [x] of end.slice(1, 5)) expect(x).toBeGreaterThanOrEqual(w);
    // The upper pennant's point and the notch sit at the same height, as on the flag.
    expect(end[2]?.[1]).toBeCloseTo(end[3]?.[1] ?? 0, 1);
    expect(end[4]?.[1]).toBeCloseTo(h + 2, 1);
  });
});
