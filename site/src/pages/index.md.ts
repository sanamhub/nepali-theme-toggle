// The page as Markdown, for agents and readers that want the text without the page.
import { markdownPage } from "../data/markdown";

export const GET = () => new Response(markdownPage(), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
