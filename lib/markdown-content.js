import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const contentRoot = path.join(process.cwd(), "content");
const kinds = ["wiki", "docs", "blog"];
const locales = ["vi", "en"];

function filesIn(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) return filesIn(filename);
    return entry.isFile() && entry.name.endsWith(".md") ? [filename] : [];
  });
}

function routeFor(kind, locale, relative) {
  const segments = relative.replace(/\.md$/, "").split(path.sep);
  if (segments.at(-1) === "index") segments.pop();
  return `${locale === "en" ? "/en" : ""}/${[kind, ...segments].join("/")}/`;
}

export function readMarkdownPages() {
  const pages = [];
  for (const kind of kinds) {
    for (const locale of locales) {
      const directory = path.join(contentRoot, kind, locale);
      for (const filename of filesIn(directory)) {
        const { data, content } = matter(fs.readFileSync(filename, "utf8"));
        const defaultPath = routeFor(kind, locale, path.relative(directory, filename));
        const url = data.path || defaultPath;
        if (!data.title || !data.description || !data.translationKey || !/^\/(?:[a-z0-9-]+\/)+$/.test(url)) {
          throw new Error(`Invalid Markdown frontmatter in ${filename}`);
        }
        pages.push({
          kind, locale, url, defaultPath, title: String(data.title),
          description: String(data.description), category: String(data.category || ""),
          translationKey: String(data.translationKey), order: Number(data.order ?? 100),
          date: String(data.date || ""), content,
          minutes: Math.max(1, Math.ceil(content.trim().split(/\s+/u).length / 200)),
        });
      }
    }
  }
  const urls = new Set();
  for (const page of pages) {
    if (urls.has(page.url)) throw new Error(`Duplicate Markdown URL ${page.url}`);
    urls.add(page.url);
  }
  return pages.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

function summary({ kind, locale, url, defaultPath, title, description, category, order, date, minutes }) {
  return { kind, locale, url, defaultPath, title, description, category, order, date, minutes };
}

export function markdownPaths(locale) {
  return readMarkdownPages().filter((page) => page.locale === locale).map((page) => page.url);
}

export function markdownPageFor(url, locale) {
  const pages = readMarkdownPages();
  const page = pages.find((entry) => entry.url === url && entry.locale === locale);
  if (!page) return null;
  const alternate = pages.find((entry) => entry.kind === page.kind && entry.translationKey === page.translationKey && entry.locale !== locale);
  const isIndex = page.defaultPath === `${locale === "en" ? "/en" : ""}/${page.kind}/`;
  const collection = pages.filter((entry) => entry.kind === page.kind && entry.locale === locale).map(summary);
  return {
    ...summary(page), isIndex, collection,
    alternatePath: alternate?.url || `${locale === "en" ? "" : "/en"}/${page.kind}/`,
    html: marked.parse(page.content, { gfm: true }),
  };
}

export function markdownSearchIndex() {
  return readMarkdownPages().map((page) => ({
    locale: page.locale, title: page.title, type: page.kind === "wiki" ? "Wiki" : page.kind === "docs" ? "Docs" : "Blog",
    url: page.url, date: page.date, excerpt: page.description, keywords: page.category,
  }));
}

export function addMarkdownBlogEntries(html, locale) {
  const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
  const entries = readMarkdownPages().filter((page) =>
    page.kind === "blog" && page.locale === locale && page.url === page.defaultPath
  );
  if (!entries.length) return html;
  const rows = entries.map((page) => `
    <a class="entry" href="${escape(page.url)}">
      <time datetime="${escape(page.date)}">${escape(page.date)}</time>
      <span class="entry-type">${escape(page.category || "Blog")}</span>
      <strong>${escape(page.title)}</strong>
      <span class="read-time">${page.minutes} ${locale === "en" ? "min" : "phút"}</span>
      <span class="entry-arrow" aria-hidden="true">↗</span>
    </a>`).join("");
  return html.replace(/(<section\b[^>]*class=["'][^"']*\barchive\b[^"']*["'][^>]*>)/i, "$1" + rows);
}
