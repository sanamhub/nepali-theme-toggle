// The rules of the Worker in index.ts, which runs for the pages only. A request that asks for Markdown (Accept: text/markdown, as agents send) gets the
// page's Markdown copy, or a Markdown 404 that points to the sitemap and llms.txt. Everyone else
// gets the static HTML as before. Every answer carries Vary: Accept, because one URL now has two
// representations.
//
// Headers from public/_headers do not apply to responses a Worker returns, so the ones for "/*" and
// "/" are repeated here; worker/index.test.ts checks that the two lists stay the same.

export interface Env {
  ASSETS: { fetch(input: Request | URL | string, init?: RequestInit): Promise<Response> };
}

const SITE = "https://nepali-theme-toggle.sanam.me";

/** The headers public/_headers gives every path. */
export const SITE_HEADERS: Readonly<Record<string, string>> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};

/** The extra header public/_headers gives the home page. */
export const HOME_LINK =
  '</index.md>; rel="alternate"; type="text/markdown", </llms.txt>; rel="help"; type="text/plain"';

const MARKDOWN_TYPES = new Set(["text/markdown", "text/x-markdown"]);

/**
 * Whether an Accept header prefers Markdown: text/markdown is listed with a quality above zero and
 * at least as high as text/html's. Wildcards count for neither, so browsers always get HTML.
 */
export function prefersMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  let markdown = 0;
  let html = 0;
  for (const range of accept.split(",")) {
    const [type = "", ...params] = range.split(";").map((part) => part.trim().toLowerCase());
    const q = params.find((param) => param.startsWith("q="));
    const quality = q ? Number.parseFloat(q.slice(2)) : 1;
    if (!Number.isFinite(quality)) continue;
    if (MARKDOWN_TYPES.has(type)) markdown = Math.max(markdown, quality);
    else if (type === "text/html") html = Math.max(html, quality);
  }
  return markdown > 0 && markdown >= html;
}

/** The Markdown copy of a page path: "/" is /index.md, "/react/" and "/react" are /react.md. */
export function markdownPath(pathname: string): string | undefined {
  if (pathname === "/" || pathname === "/index.html") return "/index.md";
  const slug = /^\/([a-z0-9-]+)\/?$/.exec(pathname)?.[1];
  return slug ? `/${slug}.md` : undefined;
}

/** The Markdown 404 body: what happened and where to go instead. */
export function notFoundMarkdown(pathname: string): string {
  return `# Not found

There is no page at \`${pathname}\` on Nepali Theme Toggle, the dark mode toggle from Nepal's flag.

- [Home page, as Markdown](${SITE}/index.md)
- [API reference](${SITE}/api.md)
- [llms.txt: what this site is and where its files are](${SITE}/llms.txt)
- [Sitemap](${SITE}/sitemap.xml)
`;
}

export function withHeaders(response: Response, pathname: string, extra: Record<string, string> = {}): Response {
  const out = new Response(response.body, response);
  for (const [name, value] of Object.entries({ ...SITE_HEADERS, ...extra })) out.headers.set(name, value);
  if (pathname === "/") out.headers.set("Link", HOME_LINK);
  const vary = out.headers.get("Vary");
  if (!vary?.split(",").some((part) => part.trim().toLowerCase() === "accept")) {
    out.headers.set("Vary", vary ? `${vary}, Accept` : "Accept");
  }
  return out;
}

export const MARKDOWN_HEADERS = { "Content-Type": "text/markdown; charset=utf-8", "Access-Control-Allow-Origin": "*" };
