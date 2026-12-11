// The hero's package manager picker: swaps the install command and remembers the choice. Without
// script the page shows npm.
import { PACKAGE_MANAGERS } from "../data/content";

const KEY = "ntt-site-pm";
const command = document.querySelector<HTMLElement>("[data-pm-cmd]");
const buttons = [...document.querySelectorAll<HTMLButtonElement>("[data-pm-pick]")];

function pick(id: string, remember: boolean) {
  const pm = PACKAGE_MANAGERS.find((p) => p.id === id);
  if (!pm || !command) return;
  command.textContent = `${pm.add} nepali-theme-toggle`;
  for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.pmPick === id));
  if (remember) {
    try {
      localStorage.setItem(KEY, id);
    } catch {}
  }
}

for (const button of buttons) button.addEventListener("click", () => pick(button.dataset.pmPick ?? "npm", true));
try {
  const saved = localStorage.getItem(KEY);
  if (saved) pick(saved, false);
} catch {}
