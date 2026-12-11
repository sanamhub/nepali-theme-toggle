// Every crawler and agent is welcome; the sitemap and llms.txt say where things are. The content
// signal (contentsignals.org) says search engines, AI answers and AI training may use the pages.
import { SITE } from "../data/content";

export const GET = () =>
  new Response(
    `User-agent: *\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
    {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    },
  );
