import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { readMarkdownPages, markdownPageFor } from "../lib/markdown-content.js";
import { contentCatalog } from "../lib/content-catalog.js";
import { prepareSearch, searchPrepared } from "../lib/taxonomy.js";

const pages = readMarkdownPages();
const cluster = pages.filter(page => page.url.includes("/library/minecraft/bedrock/")
  || (page.kind === "blog" && page.topics.includes("bedrock")));
const urls = new Set(contentCatalog().map(entry => entry.url));
const sitemap = fs.readFileSync("sitemap.xml", "utf8");

test("Bedrock pages have matching translations and pinned sources", () => {
  assert.equal(cluster.length, 48);
  for (const page of cluster) {
    const alternate = pages.filter(other => other.kind === page.kind
      && other.translationKey === page.translationKey && other.locale !== page.locale);
    assert.equal(alternate.length, 1, page.url);
    assert.match(page.content, /github\.com\/NhanAZ\/BedrockEngineeringSuite\/blob\/[a-f0-9]{40}\/docs\//);
    assert.ok(sitemap.includes(`<loc>https://nhanaz.io.vn${page.url}</loc>`), page.url);
  }
});

test("Bedrock internal links resolve to catalog entries in the same language", () => {
  for (const page of cluster) {
    for (const [, target] of page.content.matchAll(/\]\((\/[^)#\s]+)\)/g)) {
      assert.ok(urls.has(target), `${page.url} -> ${target}`);
      assert.equal(target.startsWith("/en/"), page.locale === "en", target);
    }
  }
});

test("Bedrock topics and abbreviations are searchable", () => {
  const index = prepareSearch(contentCatalog().filter(entry => entry.locale === "vi"));
  for (const query of ["BES", "RakNet", "NBT", "Golem MCP"]) {
    assert.ok(searchPrepared(index, query).some(({ entry }) =>
      entry.url.startsWith("/library/minecraft/bedrock/")), query);
  }
});

test("Markdown tables have a keyboard-accessible scroll container", () => {
  const vi = markdownPageFor("/library/minecraft/bedrock/engineering-suite/", "vi").html;
  const en = markdownPageFor("/en/library/minecraft/bedrock/engineering-suite/", "en").html;
  assert.match(vi, /class="prose-table-wrap" role="region" aria-label="Bảng có thể cuộn" tabindex="0"><table>/);
  assert.match(en, /class="prose-table-wrap" role="region" aria-label="Scrollable table" tabindex="0"><table>/);
});
