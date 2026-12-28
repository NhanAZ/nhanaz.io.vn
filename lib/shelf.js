import { readFileSync } from "node:fs";
import { libraryEntries } from "./content-catalog.js";
import { readMarkdownPages } from "./markdown-content.js";

// The order is editorial. Keys are shared by a translation pair.
export const covers = {
  "hanh-trinh-minecraft-tu-2015": "valley",
  "gui-nhung-nguoi-dang-cuoi": "flowers",
  "may-cau-hoi-hoi-qua-kho-cho-mot-doi-nguoi": "summit",
  "why-bes": "computer",
  "dang-chet-va-quyen-giet": "justice",
  "hello-internet": "street",
  "packet-layers": "plane",
  "connect-brandbook": "design",
  "minecraft-bedrock-dang-giet-nhung-thu-tung-nuoi-no-lon": "cave",
  "chatgpt-plus-40000-dong-khong-tu-nhien-ma-co": "chip",
  "world-reconstruction": "map",
  "golem-testing": "robot",
  "dau-moc": "school",
  "dich-nguoc-zalo-pc-backup": "lock",
  glyph: "cube",
  "luu-y-bai-thu-hoach-lop-boi-duong-nhan-thuc-ve-dang": "pen",
  "server-differences": "servers",
  "pocketmine-mp-la-gi": "village",
  "gioi-thieu": "camera",
  "protocol-update": "cable",
  "reliable-capture": "capture",
  "tool-comparison": "tools",
  "failure-to-test": "bug",
};

export function illustratePost(page, url) {
  const slug = (page.locale === "en" ? page.alternatePath : url).split("/").at(-2);
  const cover = covers[slug];
  if (cover) page.contentHtml = page.contentHtml.replace("</header>",
    `<img class="post-cover" src="/assets/images/shelf/${cover}.webp" alt=""></header>`);
}

export function prepareShelf(page) {
  const translations = new Map(readMarkdownPages().map((p) => [p.url, p.translationKey]));
  const order = Object.values(covers);
  page.shelf = libraryEntries(page.locale).filter((entry) => entry.kind === "blog").map((entry) => {
    let key = translations.get(entry.url);
    if (!key) {
      const original = page.locale === "vi" ? entry.url :
        readFileSync("." + entry.url + "index.html", "utf8").match(/hreflang="vi"[^>]*href="([^"]+)"/)?.[1];
      key = original?.split("/").at(-2);
    }
    return { ...entry, cover: covers[key] || "shelf" };
  }).sort((a, b) => order.indexOf(a.cover) - order.indexOf(b.cover));

  // Reuse the author's notes and FAQ. The catalogue supplies all post links.
  const html = page.contentHtml;
  const section = (id) => html.match(new RegExp('<section [^>]*' + id + '[^>]*>([\\s\\S]*?)</section>'))[1];
  page.contentHtml = [
    section("hero-title").replace(/<h1 (.*?)>(.*?)<\/h1>/, '<h2 $1>$2</h2>'),
    section("project-stories-title"), section("milestones-title"), section("manifesto-title"),
    section("answers-title"),
  ];
}
