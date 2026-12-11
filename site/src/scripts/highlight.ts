// A small syntax highlighter for the site's own snippets (HTML, JSX, Vue, Svelte, Astro, TypeScript
// and Dart). It only splits code into tokens: the pages render them as spans on the server, and the
// playground builds the same spans in the browser, so no HTML is ever parsed from a string. A full
// highlighter would cost more than everything else the page loads.

export type Token = [kind: "c" | "s" | "k" | "t" | "a" | "n" | "", text: string];

const KEYWORDS =
  "import|from|export|default|const|let|var|final|await|async|return|new|class|extends|void|true|false|null|undefined|if|else|function|as|type|interface";

// Order matters: comments and strings first, so nothing inside them is read as code.
const PATTERN = new RegExp(
  [
    String.raw`(?<c><!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|\/\/[^\n]*)`,
    String.raw`(?<s>"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\`(?:[^\`\\]|\\.)*\`)`,
    String.raw`(?<t><\/?[A-Za-z][\w.:-]*|(?<![=-])\/?>)`,
    String.raw`(?<a>[\w:@.-]+(?==))`,
    String.raw`(?<k>\b(?:${KEYWORDS})\b)`,
    String.raw`(?<n>\b\d+(?:\.\d+)?\b)`,
    String.raw`(?<y>\b[A-Z][A-Za-z0-9_]*\b)`,
  ].join("|"),
  "g",
);

/** Splits code into tokens; plain text has the empty kind. */
export function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of code.matchAll(PATTERN)) {
    const at = match.index ?? 0;
    if (at > last) tokens.push(["", code.slice(last, at)]);
    const groups = match.groups ?? {};
    const kind = (Object.keys(groups).find((name) => groups[name] !== undefined) ?? "") as string;
    tokens.push([kind === "y" ? "t" : (kind as Token[0]), match[0]]);
    last = at + match[0].length;
  }
  if (last < code.length) tokens.push(["", code.slice(last)]);
  return tokens;
}

/** Replaces an element's content with highlighted code, built as text nodes and spans. */
export function renderInto(element: HTMLElement, code: string): void {
  element.replaceChildren(
    ...tokenize(code).map(([kind, text]) => {
      if (!kind) return document.createTextNode(text);
      const span = document.createElement("span");
      span.className = `tok-${kind}`;
      span.textContent = text;
      return span;
    }),
  );
}
