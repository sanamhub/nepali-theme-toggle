// The page's own script: registers the element, then wires the page-turn picker, the "turn the
// page" buttons, the playground (its preview and its code) and the copy buttons.
import "nepali-theme-toggle/define";
import { getThemeController, runTransition, type TransitionName } from "nepali-theme-toggle";
import { type Choice, DEFAULT_CHOICE, type Framework, snippet } from "../data/content";

const toggles = () => document.querySelectorAll("nepali-theme-toggle");
const STORE = "ntt-site-transition";

// The hero's picker sets the page turn for every toggle on the page, and is remembered.
const picker = document.querySelector<HTMLFieldSetElement>("[data-transition-picker]");
function applyTransition(name: TransitionName) {
  for (const toggle of toggles()) {
    if (!toggle.hasAttribute("data-preview-toggle")) toggle.transition = name;
  }
}
try {
  const saved = localStorage.getItem(STORE) as TransitionName | null;
  const input = saved && picker?.querySelector<HTMLInputElement>(`input[value="${saved}"]`);
  if (input) {
    input.checked = true;
    applyTransition(saved);
  }
} catch {
  // Storage blocked: the default stays.
}
picker?.addEventListener("change", (event) => {
  const name = (event.target as HTMLInputElement).value as TransitionName;
  applyTransition(name);
  try {
    localStorage.setItem(STORE, name);
  } catch {}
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
  return {
    variant: (data.get("variant") as Choice["variant"]) ?? DEFAULT_CHOICE.variant,
    size: (data.get("size") as Choice["size"]) ?? DEFAULT_CHOICE.size,
    transition: (data.get("transition") as Choice["transition"]) ?? DEFAULT_CHOICE.transition,
    ...(colour ? { colour } : {}),
  };
}

function render() {
  const picked = choice();
  if (preview) {
    preview.setAttribute("variant", picked.variant);
    preview.setAttribute("size", picked.size);
    preview.setAttribute("transition", picked.transition);
    if (picked.colour) preview.style.setProperty("--ntt-crimson", picked.colour);
    else preview.style.removeProperty("--ntt-crimson");
  }
  const out = snippet(framework, picked);
  if (codeEl) codeEl.textContent = out.code;
  if (install && installText) {
    install.hidden = !out.install;
    installText.textContent = out.install ?? "";
  }
}
form?.addEventListener("change", render);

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

// Copy buttons: data-copy holds the text, data-copy-from names the element that does.
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-copy], [data-copy-from]")) {
  const label = button.textContent ?? "Copy";
  button.addEventListener("click", async () => {
    const from = button.dataset.copyFrom;
    const text = button.dataset.copy ?? (from ? document.querySelector(from)?.textContent : "") ?? "";
    try {
      await navigator.clipboard.writeText(text.trim());
      button.textContent = "Copied";
      button.dataset.done = "";
    } catch {
      button.textContent = "Select and copy";
    }
    setTimeout(() => {
      button.textContent = label;
      delete button.dataset.done;
    }, 1600);
  });
}
