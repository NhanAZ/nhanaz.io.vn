import test from "node:test";
import assert from "node:assert/strict";
import { contentCatalog } from "../lib/content-catalog.js";
import { categories, topics, normalizeSearch, prepareSearch, searchPrepared } from "../lib/taxonomy.js";

const catalog = contentCatalog();
const vi = catalog.filter((entry) => entry.locale === "vi");
const index = prepareSearch(vi);

test("Vietnamese search ignores accents and punctuation", () => {
  assert.equal(normalizeSearch("Đời sinh viên - Lập trình"), "doi sinh vien lap trinh");
  assert.ok(searchPrepared(index, "dich nguoc zalo")[0].entry.url.includes("dich-nguoc-zalo"));
});

test("topic aliases and minor typos find relevant pages", () => {
  assert.ok(searchPrepared(index, "pmmp").some(({ entry }) => entry.url === "/wiki/minecraft/pocketmine-mp/"));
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
