// The home page, the API reference and the setup guides. lastmod is the date of the last commit that changed the
// site's content, so a rebuild without changes (a dependency bump, a redeploy) does not move it.
// Without git history (a shallow clone), lastmod is left out rather than guessed.
import { execFileSync } from "node:child_process";
import { FRAMEWORK_PAGES, SITE } from "../data/content";

function lastChanged(): string | undefined {
  try {
    const date = execFileSync(
      "git",
      ["log", "-1", "--format=%cs", "--", "src", "../packages/nepali-theme-toggle/src"],
      {
        encoding: "utf8",
      },
    ).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined;
  } catch {
    return undefined;
  }
}

export const GET = () => {
  const lastmod = lastChanged();
  const urls = ["/", "/api/", ...FRAMEWORK_PAGES.map((page) => `/${page.slug}/`)]
    .map((path) => `  <url><loc>${SITE}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`)
    .join("\n");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
