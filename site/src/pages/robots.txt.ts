// Every crawler and agent is welcome; the sitemap and llms.txt say where things are.
import { SITE } from "../data/content";

export const GET = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
