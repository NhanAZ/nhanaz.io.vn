import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked, Renderer } from "marked";

const contentRoot = path.join(process.cwd(), "content");
const kinds = ["wiki", "docs", "blog"];
const locales = ["vi", "en"];

function renderMarkdown(content, locale) {
  const markdown = new Marked({
    gfm: true,
    renderer: {
      table(token) {
        const label = locale === "en" ? "Scrollable table" : "Bảng có thể cuộn";
        return `<div class="prose-table-wrap" role="region" aria-label="${label}" tabindex="0">${Renderer.prototype.table.call(this, token)}</div>\n`;
      },
    },
  });
  return markdown.parse(content);
}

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
          topics: Array.isArray(data.topics) ? data.topics.map(String) : [],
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

function summary({ kind, locale, url, defaultPath, title, description, category, topics, order, date, minutes }) {
  return { kind, locale, url, defaultPath, title, description, category, topics, order, date, minutes };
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
    html: renderMarkdown(page.content, locale),
  };
}
