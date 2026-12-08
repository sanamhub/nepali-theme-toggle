// The agent skill, served from the repository's skills/ folder so the site and `npx skills add`
// always give the same instructions.
import skill from "../../../skills/nepali-theme-toggle/SKILL.md?raw";

export const GET = () => new Response(skill, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
