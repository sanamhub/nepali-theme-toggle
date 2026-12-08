// Each setup guide as Markdown, for agents and tools that read text rather than HTML.
import type { APIRoute } from "astro";
import { DEFAULT_CHOICE, FRAMEWORK_PAGES, SITE, snippet } from "../data/content";

export function getStaticPaths() {
  return FRAMEWORK_PAGES.map((page) => ({ params: { guide: page.slug }, props: { page } }));
}

export const GET: APIRoute = ({ props }) => {
  const page = props.page as (typeof FRAMEWORK_PAGES)[number];
  const code = snippet(page.id, DEFAULT_CHOICE);
  const body = `# ${page.heading}

${page.answer}

${code.install ? `## Install\n\n\`\`\`bash\n${code.install}\n\`\`\`\n\n` : ""}## Code

\`\`\`${code.lang}
${code.code}
\`\`\`

## Good to know

${page.notes.map((note) => `- ${note}`).join("\n")}

Every variant, size and page turn, with the code for each: ${SITE}/#playground. The whole reference: ${SITE}/llms-full.txt.
`;
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
};
