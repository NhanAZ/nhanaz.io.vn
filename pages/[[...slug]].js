import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { StaticPage } from "../components/static-page.jsx";
import { markdownPaths, markdownPageFor } from "../lib/markdown-content.js";
import { addArticleTopics, catalogSummaries, contentCatalog } from "../lib/content-catalog.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skippedDirectories = new Set([".git", ".next", "en", "node_modules", "outputs", "public", "_site", ".vercel"]);

function listPages(directory, relativeDirectory = "") {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      if (skippedDirectories.has(entry.name)) return [];
      return listPages(path.join(directory, entry.name), path.join(relativeDirectory, entry.name));
    }

    if (!entry.isFile() || entry.name !== "index.html") return [];
    return [path.join(relativeDirectory, entry.name)];
  });
}

function findAlternatePath(headHtml, locale) {
  const targetLocale = locale === "en" ? "vi" : "en";
  const links = headHtml.match(/<link\b[^>]*>/gi) || [];

  for (const link of links) {
    const alternate = link.match(/\bhreflang=["']([^"']+)["']/i)?.[1];
    const href = link.match(/\bhref=["']([^"']+)["']/i)?.[1];
    if (alternate === targetLocale && href) {
      const url = new URL(href);
      return url.pathname + url.search + url.hash;
    }
  }

  return locale === "en" ? "/" : "/en/";
}

function extractPage(source, locale) {
  const headHtml = (source.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || "")
    .replace(/<link\b(?=[^>]*href=["']\/assets\/css\/site\.css[^"']*["'])[^>]*>/gi, "")
    .replace(/<script\b(?=[^>]*src=["']\/assets\/js\/theme\.js[^"']*["'])[^>]*>[\s\S]*?<\/script>/gi, "");
  const bodyHtml = source.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] || "";
  const hasSiteShell = /<header\b[^>]*class=["'][^"']*\bsite-header\b/i.test(bodyHtml);
  const mainHtml = bodyHtml.match(/<main\b[\s\S]*?<\/main>/i)?.[0];
  const contentHtml = hasSiteShell && mainHtml ? mainHtml : bodyHtml;

  return {
    alternatePath: findAlternatePath(headHtml, locale),
    contentHtml: contentHtml.replace(/<script\b(?=[^>]*src=["']\/assets\/js\/site\.js[^"']*["'])[^>]*>[\s\S]*?<\/script>/gi, ""),
    hasSiteShell,
    headHtml,
    locale,
  };
}

export default StaticPage;

export async function getStaticPaths() {
  const paths = listPages(root)
    .filter((relativePath) => !/(^|[\\/])404\.html$/i.test(relativePath))
    .map((relativePath) => {
      const segments = relativePath.split(path.sep);
      segments.pop();
      return { params: { slug: segments } };
    });

  const known = new Set(paths.map(({ params }) => "/" + params.slug.join("/") + "/"));
  for (const url of markdownPaths("vi")) {
    if (!known.has(url)) paths.push({ params: { slug: url.split("/").filter(Boolean) } });
  }
  return { paths, fallback: false };
}

export async function getStaticProps(context) {
  const locale = "vi";
  const segments = context.params.slug || [];
  const markdownPage = markdownPageFor("/" + segments.join("/") + "/", locale);
  if (markdownPage) {
    const catalogView = markdownPage.isIndex && markdownPage.kind !== "blog"
      ? { kind: markdownPage.kind, entries: catalogSummaries(contentCatalog().filter((entry) => entry.locale === locale && entry.kind === markdownPage.kind)) }
      : null;
    return { props: { markdownPage, catalogView, locale, hasSiteShell: true, alternatePath: markdownPage.alternatePath } };
  }
  const sourceDirectory = path.resolve(root, ...segments);
  const rootPath = root;
  const relativePath = path.relative(rootPath, sourceDirectory);

  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    return { notFound: true };
  }

  const sourcePath = path.join(sourceDirectory, "index.html");
  if (!fs.existsSync(sourcePath)) return { notFound: true };

  const page = extractPage(fs.readFileSync(sourcePath, "utf8"), locale);
  if (segments[0] === "posts") page.contentHtml = addArticleTopics(page.contentHtml, "/" + segments.join("/") + "/", locale);
  const catalogView = segments.join("/") === "blog"
    ? { kind: "blog", entries: catalogSummaries(contentCatalog().filter((entry) => entry.locale === locale && entry.kind === "blog")) }
    : null;
  return { props: { ...page, catalogView } };
}
