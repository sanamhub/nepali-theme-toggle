import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { defineTransition, runTransition, type TransitionOptions } from "../src/index.ts";

// The test DOM has no view transitions, so they are stubbed: each transition runs its update at
// once, and its `finished` promise settles when the test says.
const root = document.documentElement;
const original = {
  start: document.startViewTransition,
  matchMedia: window.matchMedia,
  animate: root.animate,
};
let animations: { frames: unknown; options: KeyframeAnimationOptions }[] = [];
let finishes: Array<(skipped?: boolean) => void> = [];

beforeEach(() => {
  animations = [];
  finishes = [];
  document.startViewTransition = ((update: () => void) => {
    update();
    const finished = new Promise<void>((resolve, reject) => {
      finishes.push((skipped) => (skipped ? reject(new Error("skipped")) : resolve()));
    });
    return { ready: Promise.resolve(), finished, updateCallbackDone: Promise.resolve(), skipTransition() {} };
  }) as unknown as typeof document.startViewTransition;
  window.matchMedia = ((media: string) => ({
    matches: false,
    media,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
  root.animate = ((frames: unknown, options: KeyframeAnimationOptions) => {
    animations.push({ frames, options });
    return {} as Animation;
  }) as typeof root.animate;
});

afterEach(() => {
  document.startViewTransition = original.start;
  window.matchMedia = original.matchMedia;
  root.animate = original.animate;
  root.removeAttribute("class");
  root.removeAttribute("style");
});

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

// Runs a transition and settles it, reporting what the page looked like during the update.
async function run(name: string, options: TransitionOptions = {}) {
  let during = { classes: "", duration: "", easing: "" };
  const done = runTransition(
    name,
    () => {
      during = {
        classes: root.className,
        duration: root.style.getPropertyValue("--ntt-vt-duration"),
        easing: root.style.getPropertyValue("--ntt-vt-easing"),
      };
    },
    options,
  );
  await tick();
  finishes.at(-1)?.();
  await done;
  return during;
}

describe("runTransition with view transitions", () => {
  test("the circle clips the new page in, with its own timing, and cleans up", async () => {
    const during = await run("circle", { origin: { x: 10, y: 20 } });
    expect(during).toEqual({ classes: "ntt-clip", duration: "650ms", easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    expect(animations).toHaveLength(1);
    expect(animations[0]?.options).toMatchObject({
      duration: 650,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      pseudoElement: "::view-transition-new(root)",
    });
    expect(root.className).toBe("");
    expect(root.style.getPropertyValue("--ntt-vt-duration")).toBe("");
    expect(root.style.getPropertyValue("--ntt-vt-easing")).toBe("");
  });

  test("the duration and easing options replace the transition's own", async () => {
    const during = await run("flag", { duration: 1200, easing: "linear" });
    expect(during.duration).toBe("1200ms");
    expect(animations[0]?.options).toMatchObject({ duration: 1200, easing: "linear" });
  });

  test("the fade is a crossfade in CSS, with no clip animation", async () => {
    const during = await run("fade");
    expect(during).toEqual({ classes: "ntt-fade", duration: "400ms", easing: "ease" });
    expect(animations).toHaveLength(0);
  });

  test("lifts the toggle above the transition, then puts it back", async () => {
    const lift = document.createElement("div");
    let name = "";
    const done = runTransition(
      "sunrise",
      () => {
        name = lift.style.viewTransitionName;
      },
      { lift, to: "dark" },
    );
    await tick();
    finishes.at(-1)?.();
    await done;
    expect(name).toBe("ntt-lifted");
    expect(lift.style.viewTransitionName).toBe("");
  });

  test("a second transition keeps its setup when the first one ends", async () => {
    const first = runTransition("circle", () => {});
    await tick();
    const second = runTransition("sunrise", () => {});
    await tick();
    finishes[0]?.(true);
    await first;
    expect(root.className).toBe("ntt-clip");
    expect(root.style.getPropertyValue("--ntt-vt-duration")).toBe("750ms");
    finishes[1]?.();
    await second;
    expect(root.className).toBe("");
  });

  test("a custom transition gets the options", async () => {
    let got: TransitionOptions | undefined;
    defineTransition("test-options", (update, options) => {
      got = options;
      update();
    });
    let updated = false;
    await runTransition("test-options", () => (updated = true), { duration: 5, easing: "linear" });
    expect(updated).toBe(true);
    expect(got).toMatchObject({ duration: 5, easing: "linear" });
  });

  test("reduced motion changes the theme at once", async () => {
    window.matchMedia = ((media: string) => ({ matches: true, media })) as unknown as typeof window.matchMedia;
    let updated = false;
    await runTransition("circle", () => (updated = true));
    expect(updated).toBe(true);
    expect(animations).toHaveLength(0);
  });
});
