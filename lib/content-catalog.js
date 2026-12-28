import fs from "node:fs";
import path from "node:path";
import { readMarkdownPages } from "./markdown-content.js";
import { categories, topics } from "./taxonomy.js";

// Stable identifiers are shared by both languages.
const blogTaxonomy = {
  "gioi-thieu": ["personal", "milestones", "personal-notes"],
  "dau-moc": ["personal", "milestones", "student-life"],
  "connect-brandbook": ["design", "graphic-design", "student-life"],
  glyph: ["technology", "minecraft", "programming", "open-source"],
  "gui-nhung-nguoi-dang-cuoi": ["literature", "poetry"],
  "dang-chet-va-quyen-giet": ["philosophy", "law"],
  "chatgpt-plus-40000-dong-khong-tu-nhien-ma-co": ["technology", "ai", "security"],
  "minecraft-bedrock-dang-giet-nhung-thu-tung-nuoi-no-lon": ["technology", "minecraft", "pocketmine", "open-source"],
  "may-cau-hoi-hoi-qua-kho-cho-mot-doi-nguoi": ["philosophy", "physics"],
  "hanh-trinh-minecraft-tu-2015": ["personal", "minecraft", "programming", "personal-notes"],
  "pocketmine-mp-la-gi": ["technology", "minecraft", "pocketmine", "open-source"],
  "dich-nguoc-zalo-pc-backup": ["technology", "security", "programming"],
  "chao-internet": ["personal", "personal-notes", "web"],
  "luu-y-bai-thu-hoach-lop-boi-duong-nhan-thuc-ve-dang": ["education", "student-life", "politics"],
};

const sitePages = [
  ["/", "/en/", "Trang chủ", "Home", "personal", "personal-notes", "web"],
  ["/contact/", "/en/contact/", "Liên hệ", "Contact", "personal", "personal-notes"],
  ["/privacy/", "/en/privacy/", "Riêng tư", "Privacy", "technology", "web"],
  ["/developers/", "/en/developers/", "Tài nguyên cho developer", "Developer resources", "technology", "web", "open-source"],
];

const root = process.cwd();
const read = (url) => fs.readFileSync(path.join(root, ...url.split("/").filter(Boolean), "index.html"), "utf8");
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));
const decode = (value = "") => value.replace(/<[^>]+>/g, " ").replace(/&(?:amp|quot|apos|lt|gt|nbsp|#39|#\d+|#x[\da-f]+);/gi, (entity) => {
  const named = { "&amp;": "&", "&quot;": '"', "&apos;": "'", "&lt;": "<", "&gt;": ">", "&nbsp;": " ", "&#39;": "'" };
  if (named[entity.toLowerCase()]) return named[entity.toLowerCase()];
  const hex = entity.startsWith("&#x");
  const number = Number.parseInt(entity.slice(hex ? 3 : 2, -1), hex ? 16 : 10);
  return Number.isFinite(number) && number <= 0x10ffff ? String.fromCodePoint(number) : entity;
}).replace(/\s+/g, " ").trim();

function descriptionFor(html) {
  const meta = [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => attrs(tag));
  return decode(meta.find((item) => item.name === "description")?.content || "");
}

function bodyFor(html) {
  const start = html.search(/<div\b[^>]*class="[^"]*\bprose\b[^"]*"[^>]*>/i);
  if (start < 0) return "";
  const end = html.indexOf("</article>", start);
  return decode(html.slice(start, end < 0 ? start + 50000 : end)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")).slice(0, 40000);
}

function blogRows(locale) {
  const html = fs.readFileSync(path.join(root, "content", "legacy", `blog-${locale}.txt`), "utf8");
  return [...html.matchAll(/<a\b([^>]*\bclass="[^"]*\bentry\b[^"]*"[^>]*)>([\s\S]*?)<\/a>/gi)].map(([, attributes, body]) => {
    const link = attrs(attributes);
    const time = body.match(/<time\b[^>]*datetime="([^"]*)"/i)?.[1] || "";
    return {
      url: link.href, title: decode(body.match(/<strong\b[^>]*>([\s\S]*?)<\/strong>/i)?.[1]),
      date: time, priority: Number(link["data-priority"] || 0),
      minutes: Number(body.match(/class="read-time"[^>]*>\s*(\d+)/i)?.[1] || 1),
    };
  });
}

function validate(entry) {
  if (!categories[entry.category] || entry.topics.some((id) => !topics[id])) {
    throw new Error(`Unknown taxonomy for ${entry.url}: ${entry.category}, ${entry.topics.join(", ")}`);
  }
  return entry;
}

export function addArticleTopics(html, url, locale) {
  if (!url.includes("/posts/")) return html;
  const viUrl = locale === "vi" ? url : (() => {
    const link = [...read(url).matchAll(/<link\b[^>]*>/gi)].map(([tag]) => attrs(tag))
      .find((item) => item.hreflang === "vi");
    return link ? new URL(link.href).pathname : "";
  })();
  const taxonomy = blogTaxonomy[viUrl.split("/").filter(Boolean).at(-1)];
  if (!taxonomy || !html.includes("</article>")) return html;
  const [category, ...ids] = taxonomy;
  const prefix = locale === "en" ? "/en" : "";
  const links = ids.map((id) => `<a href="${prefix}/search/?topic=${id}">${topics[id][locale]}</a>`).join("");
  const section = `<nav class="article-topics" aria-label="${locale === "en" ? "Article topics" : "Chủ đề bài viết"}">
    <a href="${prefix}/search/?category=${category}">${categories[category][locale]}</a>${links}</nav>`;
  const end = html.lastIndexOf("</article>");
  return html.slice(0, end) + section + html.slice(end);
}

export function contentCatalog() {
  const entries = new Map();
  const markdown = readMarkdownPages();
  for (const locale of ["vi", "en"]) {
    for (const row of blogRows(locale)) {
      const viUrl = locale === "vi" ? row.url : new URL(
        [...read(row.url).matchAll(/<link\b[^>]*>/gi)].map(([tag]) => attrs(tag))
          .find((link) => link.hreflang === "vi")?.href || "https://nhanaz.io.vn/",
        "https://nhanaz.io.vn",
      ).pathname;
      const slug = viUrl.split("/").filter(Boolean).at(-1);
      const taxonomy = blogTaxonomy[slug];
      if (!taxonomy) throw new Error(`Add blog taxonomy for ${viUrl}`);
      const [category, ...topics] = taxonomy;
      const html = read(row.url);
      entries.set(row.url, validate({
        ...row, locale, kind: "blog", category, topics, description: descriptionFor(html), text: bodyFor(html),
      }));
    }
  }
  for (const page of markdown) {
    const prior = entries.get(page.url);
    const category = page.category || prior?.category || (page.kind === "blog" ? "personal" : "technology");
    const pageTopics = page.topics.length ? page.topics : prior?.topics || ["web"];
    entries.set(page.url, validate({
      url: page.url, locale: page.locale, kind: page.kind, title: page.title,
      description: page.description, date: page.date || prior?.date || "",
      minutes: prior?.minutes || page.minutes, priority: prior?.priority || 0, category, topics: pageTopics,
      text: page.content.slice(0, 40000),
    }));
  }
  for (const [vi, en, viTitle, enTitle, category, ...topics] of sitePages) {
    for (const [locale, url, title] of [["vi", vi, viTitle], ["en", en, enTitle]]) {
      entries.set(url, validate({ url, locale, title, category, topics, kind: "page",
        description: descriptionFor(read(url)), date: "", priority: 0, minutes: 0 }));
    }
  }
  for (const entry of entries.values()) validate(entry);
  return [...entries.values()];
}

export function catalogSummaries(entries = contentCatalog()) {
  return entries.map(({ text, ...entry }) => entry);
}

export function libraryEntries(locale, compact = false) {
  const entries = contentCatalog().filter((entry) =>
    entry.locale === locale && entry.kind !== "page"
    && entry.url !== `${locale === "en" ? "/en" : ""}/library/`);
  return compact
    ? entries.map(({ url, title, category }) => ({ url, title, category }))
    : catalogSummaries(entries);
}
