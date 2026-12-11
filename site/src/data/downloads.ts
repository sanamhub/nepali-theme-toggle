// Download counts, read from each registry's public API when the site is built, as nepdate.com does,
// so a visit asks neither registry anything. Each count keeps the span its registry defines. A failed
// or slow request leaves that registry out; it never fails the build and never shows a made-up number.

interface Count {
  registry: string;
  count: number;
  span: string;
}

const TIMEOUT_MS = 5000;
const HEADERS = {
  "User-Agent": "nepali-theme-toggle.sanam.me build (https://github.com/sanamhub/nepali-theme-toggle)",
};

async function json(url: string): Promise<Record<string, unknown>> {
  const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return (await response.json()) as Record<string, unknown>;
}

const sources: Array<() => Promise<Count>> = [
  async () => {
    const body = await json("https://api.npmjs.org/downloads/point/last-year/nepali-theme-toggle");
    return { registry: "npm", count: Number(body.downloads), span: "in the last 12 months" };
  },
  async () => {
    const body = await json("https://pub.dev/api/packages/nepali_theme_toggle/score");
    return { registry: "pub.dev", count: Number(body.downloadCount30Days), span: "in the last 30 days" };
  },
];

async function load(): Promise<Count[]> {
  const counts = await Promise.all(
    sources.map(async (read) => {
      try {
        const value = await read();
        return Number.isFinite(value.count) && value.count > 0 ? value : null;
      } catch (error) {
        console.warn(`downloads: ${(error as Error).message}`);
        return null;
      }
    }),
  );
  return counts.filter((count) => count !== null);
}

/** Fetched once per build. */
export const downloads = await load();

/** One plain sentence, or nothing when no registry answered. */
export function downloadsLine(counts: readonly Count[] = downloads): string | undefined {
  if (!counts.length) return undefined;
  const parts = counts.map(
    ({ registry, count, span }) => `${count.toLocaleString("en")} times from ${registry} ${span}`,
  );
  return `Downloaded ${parts.join(" and ")}.`;
}
