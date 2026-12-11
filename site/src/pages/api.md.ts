// The API reference as Markdown, for agents and tools that read text rather than HTML.
import { apiMarkdown } from "../data/api";
import { API_PAGE, SITE } from "../data/content";

export const GET = () =>
  new Response(
    `# ${API_PAGE.heading}\n\n${API_PAGE.answer}\n\n${apiMarkdown()}\n\nSetup for every framework: ${SITE}/llms-full.txt.\n`,
    {
      headers: { "Content-Type": "text/markdown; charset=utf-8" },
    },
  );
