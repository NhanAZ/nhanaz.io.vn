import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { StaticPage } from "../../components/static-page.jsx";
import { markdownPaths, markdownPageFor } from "../../lib/markdown-content.js";
import { addArticleTopics, catalogSummaries, contentCatalog } from "../../lib/content-catalog.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sourceRoot = path.join(root, "en");
const skippedDirectories = new Set([".git", ".next", "node_modules", "outputs", "public", "_site", ".vercel"]);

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

function extractPage(source) {
  const headHtml = (source.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || "")
    .replace(/<link\b(?=[^>]*href=["']\/assets\/css\/site\.css[^"']*["'])[^>]*>/gi, "")
    .replace(/<script\b(?=[^>]*src=["']\/assets\/js\/theme\.js[^"']*["'])[^>]*>[\s\S]*?<\/script>/gi, "");
  const bodyHtml = source.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] || "";
  const hasSiteShell = /<header\b[^>]*class=["'][^"']*\bsite-header\b/i.test(bodyHtml);
  const mainHtml = bodyHtml.match(/<main\b[\s\S]*?<\/main>/i)?.[0];

  return {
    alternatePath: findAlternatePath(headHtml),
    contentHtml: (hasSiteShell && mainHtml ? mainHtml : bodyHtml)
      .replace(/<script\b(?=[^>]*src=["']\/assets\/js\/site\.js[^"']*["'])[^>]*>[\s\S]*?<\/script>/gi, ""),
    hasSiteShell,
    headHtml,
    locale: "en",
  };
}

function findAlternatePath(headHtml) {
  const links = headHtml.match(/<link\b[^>]*>/gi) || [];
  for (const link of links) {
    const language = link.match(/\bhreflang=["']([^"']+)["']/i)?.[1];
    const href = link.match(/\bhref=["']([^"']+)["']/i)?.[1];
    if (language === "vi" && href) {
      const url = new URL(href);
      return url.pathname + url.search + url.hash;
    }
  }
  return "/";
}

export default StaticPage;

export async function getStaticPaths() {
  const paths = listPages(sourceRoot)
    .map((relativePath) => {
      const segments = relativePath.split(path.sep);
      segments.pop();
      return { params: { slug: segments } };
    });

  const known = new Set(paths.map(({ params }) => "/en/" + params.slug.join("/") + "/"));
  for (const url of markdownPaths("en")) {
    if (!known.has(url)) paths.push({ params: { slug: url.split("/").filter(Boolean).slice(1) } });
  }
  return { paths, fallback: false };
}

export async function getStaticProps(context) {
  const segments = context.params.slug || [];
  const markdownPage = markdownPageFor("/en/" + segments.join("/") + "/", "en");
  if (markdownPage) {
    const catalogView = markdownPage.isIndex && markdownPage.kind !== "blog"
      ? { kind: markdownPage.kind, entries: catalogSummaries(contentCatalog().filter((entry) => entry.locale === "en" && entry.kind === markdownPage.kind)) }
      : null;
    return { props: { markdownPage, catalogView, locale: "en", hasSiteShell: true, alternatePath: markdownPage.alternatePath } };
  }
  const sourceDirectory = path.resolve(sourceRoot, ...segments);
  const relativePath = path.relative(sourceRoot, sourceDirectory);
  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    return { notFound: true };
  }

  const sourcePath = path.join(sourceDirectory, "index.html");
  if (!fs.existsSync(sourcePath)) return { notFound: true };
  const page = extractPage(fs.readFileSync(sourcePath, "utf8"));
  if (segments[0] === "posts") page.contentHtml = addArticleTopics(page.contentHtml, "/en/" + segments.join("/") + "/", "en");
  const catalogView = segments.join("/") === "blog"
    ? { kind: "blog", entries: catalogSummaries(contentCatalog().filter((entry) => entry.locale === "en" && entry.kind === "blog")) }
    : null;
  return { props: { ...page, catalogView } };
}
