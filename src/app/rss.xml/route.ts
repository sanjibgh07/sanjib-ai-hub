import { articles } from "@/lib/library";

export const dynamic = "force-static";

const SITE = "https://vedic-samay.local";

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
    return map[character] ?? character;
  });
}

export function GET() {
  const entries = [...articles()]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 40);

  const items = entries
    .map((entry) => {
      const url = `${SITE}/a/${entry.slug}`;
      return `    <item>
      <title>${escapeXml(entry.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(entry.date).toUTCString()}</pubDate>
      <category>${escapeXml(entry.discipline)}</category>
      <description>${escapeXml(entry.excerpt)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Vedic Samay · library</title>
    <link>${SITE}/index</link>
    <description>Essays on jyotiṣa, palmistry, numerology and vāstu.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "content-type": "application/rss+xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
