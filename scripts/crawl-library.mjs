// Clean re-crawl of the public VedaJyoti reference library.
// Public pages only (robots.txt allows all except /admin, /api/, /login, /logout).
// Output: data/library/<slug>.json (clean HTML body) + data/library/index.json
//
// Usage: node scripts/crawl-library.mjs [--limit N] [--delay MS]
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const OUT = join(process.cwd(), "data", "library");
const args = process.argv.slice(2);
const limitArg = args.indexOf("--limit");
const LIMIT = limitArg >= 0 ? Number(args[limitArg + 1]) : Infinity;
const delayArg = args.indexOf("--delay");
const DELAY = delayArg >= 0 ? Number(args[delayArg + 1]) : 120;

mkdirSync(OUT, { recursive: true });

const decode = (s) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&rsquo;/g, "’")
    .replace(/&lsquo;/g, "‘")
    .replace(/&ldquo;/g, "“")
    .replace(/&rdquo;/g, "”")
    .replace(/&hellip;/g, "…")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

const stripTags = (h) => decode(h.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

function slugFromUrl(url) {
  const path = new URL(url).pathname.replace(/^\/|\/$/g, "");
  return path === "" ? "home" : path.replace(/\//g, "-");
}

function cleanBody(fragment) {
  let h = fragment;
  // Drop non-content blocks
  h = h.replace(/<(script|style|nav|footer|header|aside|form|svg|noscript|iframe)\b[\s\S]*?<\/\1>/gi, " ");
  // Drop elements whose class/id smells like chrome
  h = h.replace(
    /<(div|section|ul|p|span)\b[^>]*(class|id)="[^"]*(?:breadcrumb|share|newsletter|subscribe|related|comment|cookie|sidebar|advert|nav-|menu|social|pagination|widget|promo|cta|author-box|back-to-top)[^"]*"[^>]*>[\s\S]*?<\/\1>/gi,
    " ",
  );
  // Remove decorative glyph-only paragraphs
  h = h.replace(/<p[^>]*>\s*[^\w<]{0,6}\s*<\/p>/gi, " ");
  // Keep a safe subset of attributes
  h = h.replace(/<(\w+)([^>]*)>/g, (m, tag, attrs) => {
    if (/^(img)$/i.test(tag)) {
      let src = (attrs.match(/\bsrc="([^"]+)"/i) || [])[1] || "";
      if (src.startsWith("/")) src = "https://vedajyoti.org" + src;
      const alt = (attrs.match(/\balt="([^"]*)"/i) || [])[1] || "";
      const w = (attrs.match(/\bwidth="([^"]+)"/i) || [])[1] || "";
      return `<img src="${src}" alt="${alt}"${w ? ` width="${w}"` : ""} loading="lazy" />`;
    }
    if (/^(a)$/i.test(tag)) {
      let href = (attrs.match(/\bhref="([^"]*)"/i) || [])[1] || "";
      if (href.startsWith("/") && !href.startsWith("//")) {
        const clean = href.split("#")[0];
        const hash = href.includes("#") ? "#" + href.split("#")[1] : "";
        const slug = slugFromUrl("https://vedajyoti.org" + clean);
        href = `/a/${slug}${hash}`;
      } else if (href.startsWith("http")) {
        const u = new URL(href);
        if (u.hostname.endsWith("vedajyoti.org")) {
          const slug = slugFromUrl(u.href);
          href = `/a/${slug}`;
        }
      }
      return `<a href="${href}">`;
    }
    if (/^(br|hr)$/i.test(tag)) return `<${tag} />`;
    return `<${tag}>`;
  });
  h = h.replace(/\s{2,}/g, " ").replace(/>\s+</g, "><").trim();
  return h;
}

function extract(html, url) {
  const title = decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "").replace(/\s*[|—]\s*VedaJyoti\s*$/i, "").trim();
  const description = decode((html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i) || [])[1] || "");
  const ogImage = (html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]*)"/i) || [])[1] || "";
  const published =
    (html.match(/<meta[^>]+property="article:published_time"[^>]+content="([^"]*)"/i) || [])[1] ||
    (html.match(/<time[^>]+datetime="([^"]+)"/i) || [])[1] ||
    "";

  let body = "";
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const article = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
  body = main ? main[1] : article ? article[1] : (html.match(/<body[^>]*>([\s\S]*?)<\/body>/i) || [])[1] || "";
  if (article && main && !main[1].includes(article[1].slice(0, 200))) body = article[1];
  const cleaned = cleanBody(body);
  const tags = [...new Set([...cleaned.matchAll(/<a[^>]+href="\/a\/tag-([a-z0-9-]+)"/g)].map((m) => m[1]))].slice(0, 8);
  const text = stripTags(cleaned);
  const words = text ? text.split(/\s+/).length : 0;

  const firstImage = (cleaned.match(/<img[^>]+src="([^"]+)"/i) || [])[1] || ogImage || "";
  const hero = firstImage.startsWith("http") ? firstImage : firstImage ? "https://vedajyoti.org" + firstImage.split("?")[0] : ogImage;

  return {
    title: title || slugFromUrl(url),
    description: description.slice(0, 400),
    excerpt: description.slice(0, 300) || text.slice(0, 260),
    published: published || "",
    tags: [...new Set(tags)].slice(0, 8),
    hero,
    html: cleaned,
    words,
    minutes: Math.max(1, Math.round(words / 200)),
  };
}

function disciplineOf(slug, tags) {
  const map = {
    palmistry: "palmistry",
    numerology: "numerology",
    vastu: "vastu",
    vaastu: "vastu",
    devotional: "devotional",
    pooja: "pooja",
    writings: "writings",
    astrology: "astrology",
  };
  if (map[slug]) return map[slug];
  const tag = tags.find((t) => map[t.replace(/^tag-/, "")]);
  if (tag) return map[tag.replace(/^tag-/, "")];
  return "astrology";
}

const sitemap = await fetch("https://vedajyoti.org/sitemap.xml", { headers: { "user-agent": UA } }).then((r) => r.text());
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => m[1])
  .filter((u) => !u.includes("/hi/"))
  .slice(0, LIMIT);

console.log(`crawling ${urls.length} urls`);

const entries = [];
const collections = [];
let failed = 0;

const queue = [...urls];
const workers = 3;
let done = 0;

async function worker() {
  while (queue.length) {
    const url = queue.shift();
    if (!url) break;
    const slug = slugFromUrl(url);
    try {
      const res = await fetch(url, { headers: { "user-agent": UA, "accept-language": "en" } });
      if (!res.ok) throw new Error(String(res.status));
      const html = await res.text();
      const data = extract(html, url);
      const isCollection = slug.startsWith("tag-");
      const entry = {
        slug,
        url: url.replace("vedajyoti.org/hi/", "vedajyoti.org/"),
        kind: isCollection ? "collection" : slug === "home" ? "home" : "article",
        discipline: disciplineOf(slug, data.tags),
        title: data.title,
        description: data.description,
        excerpt: data.excerpt,
        date: data.published,
        tags: data.tags,
        hero: data.hero,
        words: data.words,
        minutes: data.minutes,
      };
      writeFileSync(join(OUT, `${slug}.json`), JSON.stringify({ ...entry, html: data.html }), "utf8");
      entries.push(entry);
      if (isCollection) {
        const countMatch = stripTags(html).match(/(\d+)\s+entr/i);
        collections.push({ slug, title: data.title, count: countMatch ? Number(countMatch[1]) : null, description: data.description });
      }
    } catch (error) {
      failed += 1;
      console.error("FAIL", url, String(error));
    }
    done += 1;
    if (done % 50 === 0) console.log(`${done}/${urls.length} (${failed} failed)`);
    await new Promise((r) => setTimeout(r, DELAY));
  }
}

await Promise.all(Array.from({ length: workers }, worker));

writeFileSync(
  join(OUT, "index.json"),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      source: "https://vedajyoti.org/sitemap.xml",
      entries: entries.sort((a, b) => (a.date < b.date ? 1 : -1)),
      collections: collections.sort((a, b) => (b.count ?? 0) - (a.count ?? 0)),
    },
    null,
    0,
  ),
  "utf8",
);

console.log(`done: ${entries.length} entries, ${collections.length} collections, ${failed} failed`);
