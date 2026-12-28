import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { prepareShelf } from "../lib/shelf.js";
import { contentCatalog, libraryEntries } from "../lib/content-catalog.js";
import nextConfig from "../next.config.mjs";
import { categories, topics, normalizeSearch, prepareSearch, searchPrepared } from "../lib/taxonomy.js";

const catalog = contentCatalog();
const vi = catalog.filter((entry) => entry.locale === "vi");
const index = prepareSearch(vi);

test("the two shelves keep all posts, matching covers and the original FAQ", () => {
  const pairs = ["vi", "en"].map((locale) => {
    const contentHtml = readFileSync(locale === "vi" ? "index.html" : "en/index.html", "utf8");
    const page = { locale, contentHtml };
    prepareShelf(page);
    const posts = catalog.filter((entry) => entry.locale === locale && entry.kind === "blog");
    assert.deepEqual(page.shelf.map((item) => item.url).sort(), posts.map((item) => item.url).sort());
    assert.match(page.contentHtml.at(-1), /class="answer-card"/);
    return page.shelf.map(({ cover }) => {
      assert.ok(existsSync(`assets/images/shelf/${cover}.webp`), cover);
      return cover;
    });
  });
  assert.deepEqual(pairs[0], pairs[1]);
});

test("Vietnamese search ignores accents and punctuation", () => {
  assert.equal(normalizeSearch("Đời sinh viên - Lập trình"), "doi sinh vien lap trinh");
  assert.ok(searchPrepared(index, "dich nguoc zalo")[0].entry.url.includes("dich-nguoc-zalo"));
});

test("topic aliases and minor typos find relevant pages", () => {
  assert.ok(searchPrepared(index, "pmmp").some(({ entry }) => entry.url === "/library/minecraft/pocketmine-mp/"));
  assert.ok(searchPrepared(index, "pocktemine").some(({ entry }) => entry.topics.includes("pocketmine")));
});

test("article text is searchable and exact titles rank first", () => {
  const fixture = prepareSearch([
    { title: "Một trang", category: "technology", topics: [], description: "", url: "/a/", date: "", text: "uniquephrase" },
    { title: "Uniquephrase", category: "technology", topics: [], description: "", url: "/b/", date: "" },
  ]);
  assert.equal(searchPrepared(fixture, "uniquephrase")[0].entry.url, "/b/");
  assert.equal(searchPrepared(fixture, "uniquephrase").length, 2);
});

test("catalog uses known IDs and has unique URLs in each language", () => {
  assert.equal(new Set(catalog.map((entry) => entry.url)).size, catalog.length);
  for (const entry of catalog) {
    assert.ok(categories[entry.category], entry.url);
    for (const id of entry.topics) assert.ok(topics[id], entry.url);
  }
  assert.equal(vi.filter((entry) => entry.kind === "blog").length,
    catalog.filter((entry) => entry.locale === "en" && entry.kind === "blog").length);
});

test("the library combines articles, notes and guides in both languages", () => {
  for (const locale of ["vi", "en"]) {
    const entries = libraryEntries(locale);
    for (const kind of ["blog", "wiki", "docs"]) {
      assert.ok(entries.some((entry) => entry.kind === kind), `${locale}: ${kind}`);
    }
    assert.ok(entries.every((entry) => entry.url !== `${locale === "en" ? "/en" : ""}/library/`));
    assert.deepEqual(libraryEntries(locale, true).map((entry) => entry.url), entries.map((entry) => entry.url));
  }
});

test("old collection indexes redirect to search", async () => {
  const redirects = await nextConfig.redirects();
  for (const prefix of ["", "/en"]) {
    for (const section of ["wiki", "docs", "blog"]) {
      assert.ok(redirects.some((redirect) => redirect.source === `${prefix}/${section}`
        && redirect.destination === `${prefix}/search/` && redirect.permanent));
    }
    assert.ok(redirects.some((redirect) => redirect.source === `${prefix}/library`
      && redirect.destination === `${prefix}/search/` && redirect.permanent));
    for (const section of ["wiki", "docs"]) {
      assert.ok(redirects.some((redirect) => redirect.source === `${prefix}/${section}/:path*`
        && redirect.destination === `${prefix}/library/:path*/` && redirect.permanent));
    }
  }
});
