// The full reference in one file: the page's Markdown, then every framework's snippet, then the skill.
import skill from "../../../skills/nepali-theme-toggle/SKILL.md?raw";
import { markdownPage } from "../data/markdown";

export const GET = () =>
  new Response(`${markdownPage({ allSnippets: true })}\n\n---\n\n${skill.replace(/^---[\s\S]*?---\n/, "")}`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
