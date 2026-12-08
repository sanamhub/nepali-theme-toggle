// The blocking script for the page's <head>. It runs before the first paint, so a visitor who picked
// dark never sees a white flash, and the toggles' knobs are already where they belong. It does what
// ThemeController's first apply does, in as few bytes as possible.

import type { Preference, ThemeOptions } from "./controller.js";

/**
 * The head script's source, without the `<script>` tag. Put it inline, as early in `<head>` as you
 * can, before any stylesheet.
 */
export function themeScript(options: ThemeOptions = {}): string {
  const key = literal(options.storageKey ?? "theme");
  const attribute = literal(options.attribute ?? "data-theme");
  const fallback = literal(options.defaultPreference ?? ("system" satisfies Preference));
  const scheme = options.colorScheme ?? true;
  return [
    "(function(){",
    "var d=document.documentElement,p;",
    `try{p=localStorage.getItem(${key})}catch(e){}`,
    `if(p!=="light"&&p!=="dark"&&p!=="system")p=${fallback};`,
    'var t=p==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):p;',
    `var a=${attribute};`,
    'if(a==="class"){d.classList.remove("light","dark");d.classList.add(t)}else d.setAttribute(a,t);',
    scheme ? "d.style.colorScheme=t;" : "",
    'd.style.setProperty("--ntt-on",t==="dark"?"1":"0");',
    'd.style.setProperty("--ntt-pick",p==="light"?"0":p==="system"?"1":"2")',
    "})()",
  ].join("");
}

// A JavaScript string literal that is also safe inside an HTML <script> element.
function literal(value: string): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/** The head script wrapped in a `<script>` tag, for templates that take raw HTML. */
export function themeScriptTag(options: ThemeOptions = {}, nonce?: string): string {
  return `<script${nonce ? ` nonce="${nonce.replace(/"/g, "&quot;")}"` : ""}>${themeScript(options)}</script>`;
}
