import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import worker from "./index";
import { type Env, HOME_LINK, markdownPath, notFoundMarkdown, prefersMarkdown, SITE_HEADERS } from "./negotiate";

// A stand-in for the static assets: a few pages and their Markdown copies; anything else is 404.
const FILES: Record<string, [string, string]> = {
  "/": ["<!doctype html><h1>Home</h1>", "text/html"],
  "/react/": ["<!doctype html><h1>React</h1>", "text/html"],
  "/index.md": ["# Home", "text/markdown"],
  "/react.md": ["# React", "text/markdown"],
  "/api.md": ["# API", "text/markdown"],
};
const env: Env = {
  ASSETS: {
    async fetch(input) {
      const { pathname } = new URL(input instanceof Request ? input.url : String(input));
      const file = FILES[pathname];
      return file
        ? new Response(file[0], { headers: { "Content-Type": file[1] } })
        : new Response("<!doctype html><h1>Not found</h1>", { status: 404, headers: { "Content-Type": "text/html" } });
    },
  },
};
const get = (path: string, accept?: string, method = "GET") =>
  worker.fetch(
    new Request(`https://nepali-theme-toggle.sanam.me${path}`, {
      method,
      headers: accept ? { Accept: accept } : {},
    }),
    env,
  );

describe("prefersMarkdown", () => {
  test("asks for Markdown", () => {
    expect(prefersMarkdown("text/markdown")).toBe(true);
    expect(prefersMarkdown("text/markdown, text/html;q=0.9")).toBe(true);
    expect(prefersMarkdown("text/x-markdown")).toBe(true);
    expect(prefersMarkdown("text/html, text/markdown")).toBe(true);
  });
  test("browsers and everyone else get HTML", () => {
    expect(prefersMarkdown(null)).toBe(false);
    expect(prefersMarkdown("*/*")).toBe(false);
    expect(prefersMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")).toBe(false);
    expect(prefersMarkdown("text/html, text/markdown;q=0.5")).toBe(false);
    expect(prefersMarkdown("text/markdown;q=0")).toBe(false);
    expect(prefersMarkdown("text/markdown;q=oops")).toBe(false);
  });
});

describe("markdownPath", () => {
  test("maps pages to their Markdown copies", () => {
    expect(markdownPath("/")).toBe("/index.md");
    expect(markdownPath("/react/")).toBe("/react.md");
    expect(markdownPath("/react")).toBe("/react.md");
  });
  test("leaves other paths alone", () => {
    expect(markdownPath("/a/b/")).toBeUndefined();
    expect(markdownPath("/../x")).toBeUndefined();
  });
});

describe("the Worker", () => {
  test("serves HTML with Vary: Accept and the site's headers", async () => {
    const response = await get("/", "text/html");
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("text/html");
    expect(response.headers.get("Vary")).toBe("Accept");
    expect(response.headers.get("Link")).toBe(HOME_LINK);
    for (const [name, value] of Object.entries(SITE_HEADERS)) expect(response.headers.get(name)).toBe(value);
    expect(await response.text()).toContain("<h1>Home</h1>");
  });

  test("serves the home page's Markdown to agents", async () => {
    const response = await get("/", "text/markdown");
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
    expect(response.headers.get("Vary")).toBe("Accept");
    expect(await response.text()).toBe("# Home");
  });

  test("serves a guide's Markdown, with or without the trailing slash", async () => {
    expect(await (await get("/react/", "text/markdown")).text()).toBe("# React");
    expect(await (await get("/react", "text/markdown")).text()).toBe("# React");
  });

  test("answers an unknown path with a Markdown 404 for agents", async () => {
    const response = await get("/nowhere", "text/markdown");
    expect(response.status).toBe(404);
    expect(response.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
    expect(response.headers.get("Vary")).toBe("Accept");
    const body = await response.text();
    expect(body).toBe(notFoundMarkdown("/nowhere"));
    expect(body).toContain("/llms.txt");
    expect(body).toContain("/sitemap.xml");
  });

  test("keeps the HTML 404 for browsers", async () => {
    const response = await get("/nowhere", "text/html");
    expect(response.status).toBe(404);
    expect(response.headers.get("Content-Type")).toBe("text/html");
    expect(response.headers.get("Vary")).toBe("Accept");
  });

  test("sends no body for HEAD", async () => {
    const response = await get("/nowhere", "text/markdown", "HEAD");
    expect(response.status).toBe(404);
    expect(await response.text()).toBe("");
  });

  test("adds Accept to an existing Vary once", async () => {
    const vary: Env = {
      ASSETS: { fetch: async () => new Response("x", { headers: { Vary: "Accept-Encoding" } }) },
    };
    const response = await worker.fetch(new Request("https://nepali-theme-toggle.sanam.me/react/"), vary);
    expect(response.headers.get("Vary")).toBe("Accept-Encoding, Accept");
  });
});

// The Worker repeats public/_headers for the paths it answers; they must not drift apart.
test("SITE_HEADERS and HOME_LINK match public/_headers", () => {
  const blocks = new Map<string, Record<string, string>>();
  let current = "";
  for (const line of readFileSync(new URL("../public/_headers", import.meta.url), "utf8").split(/\r?\n/)) {
    if (!line.trim()) continue;
    if (!line.startsWith(" ")) {
      current = line.trim();
      blocks.set(current, {});
    } else {
      const at = line.indexOf(":");
      const block = blocks.get(current);
      if (block) block[line.slice(0, at).trim()] = line.slice(at + 1).trim();
    }
  }
  expect(blocks.get("/*")).toEqual({ ...SITE_HEADERS });
  expect(blocks.get("/")).toEqual({ Link: HOME_LINK });
});
