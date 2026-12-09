// Crawl the public vedajyoti.org library into local Markdown + JSON.
// Personal, local use only. Honours robots.txt: public pages are allowed.
// Usage: node scripts/crawl-public.mjs --limit 10 --out data/public-library

import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
function arg(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const SITE = arg("--site", "https://vedajyoti.org");
const SITEMAP = SITE + "/sitemap.xml";
const OUT = resolve(arg("--out", "data/public-library"));
const LIMIT = Number(arg("--limit", "0"));
const DELAY = Number(arg("--delay", "150"));
const CONCURRENCY = 3;

function decode(s) {
  return s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&rsquo;/g, "'").replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"').replace(/&hellip;/g, "...");
}

function htmlToMarkdown(html) {
  let s = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<svg[\s\S]*?<\/svg>/gi, "");
  s = s.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, t) => `\n\n${"#".repeat(Number(n))} ${strip(t)}\n\n`);
  s = s.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, t) => `\n- ${inline(t)}`);
  s = s.replace(/<(p|div|section|blockquote|br)[^>]*>/gi, "\n\n");
  s = s.replace(/<\/(p|div|section|blockquote)>/gi, "\n\n");
  s = s.replace(/<img[^>]*src="([^"]+)"[^>]*>/gi, (_, src) => `\n\n![](${src})\n\n`);
  s = s.replace(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, text) => `[${strip(text)}](${href})`);
  s = s.replace(/<[^>]+>/g, "");
  s = decode(s);
  s = s.split("\n")
    .filter((line) => !/^(On this page|Where you are|Back to top|↑ Back to top)/i.test(line.trim()))
    .filter((line) => !/^\[Home\]\(\/\)/.test(line.trim()))
    .filter((line) => (line.match(/\[[^\]]+\]\([^)]+\)/g) || []).length < 4 || line.length > 600)
    .join("\n");
  s = s.replace(/\n{3,}/g, "\n\n").replace(/[ \t]{2,}/g, " ").trim();
  return s;
}
function strip(t) { return decode(t.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim(); }
function inline(t) { return strip(t); }

function extractMain(html) {
  const candidates = [
    /<article[^>]*>([\s\S]*?)<\/article>/i,
    /<div[^>]*class="[^"]*(?:gh-content|post-content|entry-content)[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/(?:article|main|div)>/i,
    /<main[^>]*>([\s\S]*?)<\/main>/i,
  ];
  for (const re of candidates) {
    const m = html.match(re);
    if (m && m[1].length > 200) return m[1];
  }
  return html;
}

function meta(html, key) {
  const m = html.match(new RegExp(`<meta[^>]+(?:property|name)="${key}"[^>]+content="([^"]+)"`, "i"));
  return m ? decode(m[1]) : "";
}

async function fetchText(url) {
  const r = await fetch(url, { headers: { "user-agent": "personal-library-mirror/1.0" } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  await mkdir(OUT, { recursive: true });
  const xml = await fetchText(SITEMAP);
  let urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
  if (LIMIT > 0) urls = urls.slice(0, LIMIT);
  console.log(`sitemap: ${urls.length} URLs`);

  const index = [];
  let cursor = 0;
  async function worker() {
    while (cursor < urls.length) {
      const url = urls[cursor++];
      try {
        const html = await fetchText(url);
        const title = meta(html, "og:title") || (html.match(/<title>([^<]*)<\/title>/i) || [])[1] || url;
        const date = meta(html, "article:published_time") || (html.match(/<time[^>]+datetime="([^"]+)"/i) || [])[1] || "";
        const body = htmlToMarkdown(extractMain(html));
        const slug = url.replace(SITE, "").replace(/^\/|\/$/g, "").replace(/[^a-z0-9\-]/gi, "-") || "home";
        const file = `${slug}.md`;
        const front = `---\ntitle: ${JSON.stringify(decode(title))}\nsource: ${url}\ndate: ${date}\n---\n\n`;
        await writeFile(join(OUT, file), front + body + "\n", "utf8");
        index.push({ title: decode(title), url, date, file, chars: body.length });
        console.log(`ok ${index.length}/${urls.length} ${body.length} chars ${url}`);
      } catch (e) {
        console.log(`fail ${url}: ${e.message}`);
      }
      await sleep(DELAY);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  index.sort((a, b) => a.url.localeCompare(b.url));
  await writeFile(join(OUT, "index.json"), JSON.stringify(index, null, 2), "utf8");
  console.log(`done: ${index.length} files in ${OUT}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
