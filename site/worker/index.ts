// The Worker in front of the site's static files, for the pages only (wrangler.jsonc lists which
// paths reach it). The rules are in negotiate.ts: the Workers runtime reads every named export of
// this module as an entry point, so this file exports the handler and nothing else.
import { type Env, MARKDOWN_HEADERS, markdownPath, notFoundMarkdown, prefersMarkdown, withHeaders } from "./negotiate";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (!prefersMarkdown(request.headers.get("Accept"))) {
      return withHeaders(await env.ASSETS.fetch(request), url.pathname);
    }
    const path = markdownPath(url.pathname);
    if (path) {
      const markdown = await env.ASSETS.fetch(new URL(path, url));
      if (markdown.ok) return withHeaders(markdown, url.pathname, MARKDOWN_HEADERS);
    }
    const body = request.method === "HEAD" ? null : notFoundMarkdown(url.pathname);
    return withHeaders(new Response(body, { status: 404 }), url.pathname, MARKDOWN_HEADERS);
  },
};
