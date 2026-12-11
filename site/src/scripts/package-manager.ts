// The hero's package manager picker: swaps the install command and remembers the choice. Without
// script the page shows npm.
import { PACKAGE_MANAGERS } from "../data/content";

const KEY = "ntt-site-pm";
const command = document.querySelector<HTMLElement>("[data-pm-cmd]");
const select = document.querySelector<HTMLSelectElement>("[data-pm-select]");

function pick(id: string) {
  const pm = PACKAGE_MANAGERS.find((p) => p.id === id);
  if (!pm || !command || !select) return;
  command.textContent = `${pm.add} nepali-theme-toggle`;
  select.value = pm.id;
}

select?.addEventListener("change", () => {
  pick(select.value);
  try {
    localStorage.setItem(KEY, select.value);
  } catch {}
});
try {
  pick(localStorage.getItem(KEY) ?? "npm");
} catch {}
