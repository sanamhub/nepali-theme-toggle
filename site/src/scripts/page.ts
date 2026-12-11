// The page's own script: registers the element, then wires the page-turn picker, the "turn the
// page" buttons, the playground (its preview and its code) and the copy buttons.
import "nepali-theme-toggle/define";
import { getThemeController, runTransition, type TransitionName } from "nepali-theme-toggle";
import "./fun-register";
import { type Choice, DEFAULT_CHOICE, type Framework, snippet } from "../data/content";
import "./copy";
import { renderInto } from "./highlight";
import { type Look, onLook, resetLook, setLook } from "./look";
import "./package-manager";

// The hero's picker and the playground set one look for every toggle on the site (./look).
const picker = document.querySelector<HTMLFieldSetElement>("[data-transition-picker]");
picker?.addEventListener("change", (event) => {
  setLook({ transition: (event.target as HTMLInputElement).value });
});

// "Turn the page with ...": plays that transition once, growing from the button that was pressed.
const controller = getThemeController();
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-play]")) {
  button.addEventListener("click", () => {
    const box = button.getBoundingClientRect();
    void runTransition(button.dataset.play as TransitionName, () => controller.toggle(), {
      origin: { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      to: controller.resolved === "dark" ? "light" : "dark",
    });
  });
}

// Playground: the form drives the preview toggle and the code for the selected framework.
const form = document.querySelector<HTMLFormElement>("[data-playground] form");
const preview = document.querySelector<HTMLElement>("[data-preview-toggle]");
const codeEl = document.querySelector<HTMLElement>("[data-code]");
const install = document.querySelector<HTMLElement>("[data-install]");
const installText = document.querySelector<HTMLElement>("[data-install-text]");
const panel = document.getElementById("code-panel");
let framework: Framework = "html";

function choice(): Choice {
  const data = new FormData(form ?? undefined);
  const colour = String(data.get("colour") ?? "");
  const night = data.get("night") === "dim" ? "dim" : undefined;
  return {
    variant: (data.get("variant") as Choice["variant"]) ?? DEFAULT_CHOICE.variant,
    size: (data.get("size") as Choice["size"]) ?? DEFAULT_CHOICE.size,
    transition: (data.get("transition") as Choice["transition"]) ?? DEFAULT_CHOICE.transition,
    ...(colour ? { colour } : {}),
    ...(night ? { night } : {}),
  };
}

function render() {
  const picked = choice();
  if (preview) {
    preview.setAttribute("variant", picked.variant);
    preview.setAttribute("size", picked.size);
    preview.setAttribute("transition", picked.transition);
    if (picked.night) preview.setAttribute("night", picked.night);
    else preview.removeAttribute("night");
    if (picked.colour) preview.style.setProperty("--ntt-crimson", picked.colour);
    else preview.style.removeProperty("--ntt-crimson");
  }
  const out = snippet(framework, picked);
  if (codeEl) renderInto(codeEl, out.code);
  if (install && installText) {
    install.hidden = !out.install;
    installText.textContent = out.install ?? "";
  }
}
// The page turn, the night knob and the colour go to the whole site; the shape and the size only
// to the preview.
const SITE_WIDE = new Set(["transition", "night", "colour"]);
form?.addEventListener("change", (event) => {
  const field = event.target as HTMLInputElement;
  if (SITE_WIDE.has(field.name)) setLook({ [field.name]: field.value || undefined });
  else render();
});
form?.querySelector("[data-reset]")?.addEventListener("click", () => {
  form.reset();
  resetLook();
});

function check(name: string, value: string) {
  const input = form?.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);
  if (input) input.checked = true;
}
onLook((look: Look) => {
  const transition = look.transition ?? DEFAULT_CHOICE.transition;
  const pick = picker?.querySelector<HTMLInputElement>(`input[value="${transition}"]`);
  if (pick) pick.checked = true;
  // The playground's code has no playful page turns; its own pick stays when one is chosen.
  check("transition", transition);
  check("night", look.night ?? "");
  check("colour", look.colour ?? "");
  render();
});

// Framework tabs: one panel whose content changes, arrow keys move between tabs.
const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-tabs] [role=tab]"));
function select(tab: HTMLButtonElement, focus = false) {
  for (const other of tabs) {
    const on = other === tab;
    other.setAttribute("aria-selected", String(on));
    other.tabIndex = on ? 0 : -1;
  }
  framework = tab.dataset.framework as Framework;
  panel?.setAttribute("aria-labelledby", tab.id);
  if (focus) tab.focus();
  render();
}
for (const tab of tabs) {
  tab.addEventListener("click", () => select(tab));
  tab.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(tab);
    const next =
      event.key === "ArrowRight"
        ? tabs[(index + 1) % tabs.length]
        : event.key === "ArrowLeft"
          ? tabs[(index - 1 + tabs.length) % tabs.length]
          : event.key === "Home"
            ? tabs[0]
            : event.key === "End"
              ? tabs[tabs.length - 1]
              : undefined;
    if (!next) return;
    event.preventDefault();
    select(next, true);
  });
}
