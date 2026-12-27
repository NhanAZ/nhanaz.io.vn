import Head from "next/head";
import { CollectionExplorer } from "./content-search.jsx";
import { categories, topics, labelFor } from "../lib/taxonomy.js";

const origin = "https://nhanaz.io.vn";
const themeInit = `(() => {
  const root = document.documentElement;
  let theme = null;
  try { theme = localStorage.getItem("nhanaz-color-theme"); } catch {}
  if (theme !== "light" && theme !== "dark") theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#11110f" : "#ffffff");
})();`;

function CollectionSidebar({ page, english }) {
  const root = page.collection.find((entry) => entry.defaultPath === `${english ? "/en" : ""}/${page.kind}/`);
  const base = `${english ? "/en" : ""}/${page.kind}/`;
  const tree = new Map();
  for (const entry of page.collection) {
    if (entry === root) continue;
    const segments = entry.defaultPath.slice(base.length).split("/").filter(Boolean);
    let children = tree;
    let node;
    for (const segment of segments) {
      if (!children.has(segment)) children.set(segment, { segment, children: new Map() });
      node = children.get(segment);
      children = node.children;
    }
    if (node) node.entry = entry;
  }
  const renderTree = (nodes) => [...nodes.values()].map((node) => (
    <div className={node.children.size ? "knowledge-nav-group" : "knowledge-nav-leaf"} key={node.segment}>
      {node.entry ? (
        <a href={node.entry.url} aria-current={node.entry.url === page.url ? "page" : undefined}>{node.entry.title}</a>
      ) : (
        <p>{topics[node.segment] ? labelFor(topics, node.segment, english ? "en" : "vi") : node.segment.replaceAll("-", " ")}</p>
      )}
      {node.children.size > 0 && <div className="knowledge-nav-children">{renderTree(node.children)}</div>}
    </div>
  ));
  const navigation = (
      <nav aria-label={english ? "Collection navigation" : "Điều hướng thư mục"}>
        <p className="knowledge-sidebar-label">{english ? "In this collection" : "Trong thư mục"}</p>
        {root && <a href={root.url} aria-current={root.url === page.url ? "page" : undefined}>{english ? "Overview" : "Tổng quan"}</a>}
        {renderTree(tree)}
      </nav>
  );
  return (
    <aside className="knowledge-sidebar">
      <div className="knowledge-sidebar-desktop">{navigation}</div>
      <details className="knowledge-sidebar-mobile">
        <summary>{english ? "Browse pages" : "Duyệt các trang"}</summary>
        {navigation}
      </details>
    </aside>
  );
}

export function MarkdownPage({ page, locale, catalog }) {
  const english = locale === "en";
  const canonical = origin + page.url;
  const other = page.alternatePath;
  const vi = english ? other : page.url;
  const en = english ? page.url : other;
  const schema = {
    "@context": "https://schema.org",
    "@type": page.kind === "blog" ? "BlogPosting" : "WebPage",
    "headline": page.title,
    "description": page.description,
    "url": canonical,
    "inLanguage": locale,
    ...(page.date ? { datePublished: page.date } : {}),
    "author": { "@id": origin + "/#person" },
  };
  const entries = page.collection.filter((entry) => !entry.url.endsWith(`/${page.kind}/`) && entry.url !== page.url);
  return (
    <>
      <Head>
        <title>{page.title} - NhanAZ</title>
        <meta name="description" content={page.description} />
        <meta name="robots" content="index, follow" />
        <meta name="theme-color" content="#ffffff" />
        <link rel="canonical" href={canonical} />
        <link rel="alternate" hrefLang="vi" href={origin + vi} />
        <link rel="alternate" hrefLang="en" href={origin + en} />
        <link rel="alternate" hrefLang="x-default" href={origin + vi} />
        <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
        <meta property="og:title" content={page.title} />
        <meta property="og:description" content={page.description} />
        <meta property="og:url" content={canonical} />
        <meta property="og:type" content={page.kind === "blog" ? "article" : "website"} />
        <meta property="og:image" content={origin + "/assets/images/web-preview.png"} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.title} />
        <meta name="twitter:description" content={page.description} />
        <meta name="twitter:image" content={origin + "/assets/images/web-preview.png"} />
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      </Head>
      {page.kind === "blog" ? (
        <main id="main" className="shell">
          <article>
            <header className="article-header">
              <div className="article-meta">
                <span>Blog</span>
                <ul><li>{page.date}</li><li>{labelFor(categories, page.category, locale)}</li><li>{page.minutes} {english ? "min read" : "phút đọc"}</li></ul>
              </div>
              <div className="article-title"><h1>{page.title}</h1><p>{page.description}</p></div>
            </header>
            <div className="article-layout">
              <aside className="article-rail"><a className="text-link" href={english ? "/en/blog/" : "/blog/"}>← {english ? "All writing" : "Tất cả bài viết"}</a></aside>
              <div className="prose" dangerouslySetInnerHTML={{ __html: page.html }} />
            </div>
            <nav className="article-topics" aria-label={english ? "Article topics" : "Chủ đề bài viết"}>
              {page.category && <a href={`${english ? "/en" : ""}/search/?category=${page.category}`}>{labelFor(categories, page.category, locale)}</a>}
              {page.topics.map((id) => <a key={id} href={`${english ? "/en" : ""}/search/?topic=${id}`}>{labelFor(topics, id, locale)}</a>)}
            </nav>
          </article>
        </main>
      ) : (
        <main id="main" className="shell knowledge-layout">
          <CollectionSidebar page={page} english={english} />
          <article className="knowledge-article">
            <header className="knowledge-heading">
              <p>{page.kind === "wiki" ? "Wiki" : "Docs"}{page.category ? ` - ${labelFor(categories, page.category, locale)}` : ""}</p>
              <h1>{page.title}</h1>
              <div>{page.description}</div>
            </header>
            <div className="article-layout knowledge-reading">
              <div className="prose" dangerouslySetInnerHTML={{ __html: page.html }} />
              <aside className="article-rail" />
            </div>
            {page.isIndex && entries.length > 0 && (
              <section className="knowledge-list">
                <h2>{english ? "Pages" : "Các trang"}</h2>
                {catalog ? <CollectionExplorer entries={catalog} locale={locale} kind={page.kind} /> : entries.map((entry) => (
                  <a href={entry.url} key={entry.url}>
                    <span><strong>{entry.title}</strong><small>{entry.description}</small></span><span aria-hidden="true">↗</span>
                  </a>
                ))}
              </section>
            )}
          </article>
        </main>
      )}
    </>
  );
}
