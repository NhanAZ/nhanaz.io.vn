import Head from "next/head";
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

function LibrarySidebar({ entries, page, locale }) {
  const english = locale === "en";
  const navigation = (
    <nav aria-label={english ? "Library navigation" : "Điều hướng thư viện"}>
      <a href={english ? "/en/search/" : "/search/"}>{english ? "Search all content" : "Tìm trong mọi nội dung"}</a>
      {Object.keys(categories).map((category) => {
        const group = entries.filter((entry) => entry.category === category)
          .sort((a, b) => a.title.localeCompare(b.title, locale));
        if (!group.length) return null;
        return (
          <details className="knowledge-nav-group" key={category} open={page.category === category || undefined}>
            <summary>{labelFor(categories, category, locale)}</summary>
            <div className="knowledge-nav-children">
              {group.map((entry) => <a key={entry.url} href={entry.url}
                aria-current={entry.url === page.url ? "page" : undefined}>{entry.title}</a>)}
            </div>
          </details>
        );
      })}
    </nav>
  );
  return (
    <aside className="knowledge-sidebar">
      <div className="knowledge-sidebar-desktop">{navigation}</div>
      <details className="knowledge-sidebar-mobile">
        <summary>{english ? "Browse by category" : "Duyệt theo danh mục"}</summary>
        {navigation}
      </details>
    </aside>
  );
}

export function MarkdownPage({ page, locale, catalog = [] }) {
  const english = locale === "en";
  const canonical = origin + page.url;
  const vi = english ? page.alternatePath : page.url;
  const en = english ? page.url : page.alternatePath;
  const schema = {
    "@context": "https://schema.org",
    "@type": page.kind === "blog" ? "BlogPosting" : "WebPage",
    headline: page.title,
    description: page.description,
    url: canonical,
    inLanguage: locale,
    ...(page.date ? { datePublished: page.date } : {}),
    author: { "@id": origin + "/#person" },
  };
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
        <main id="main" className="shell knowledge-layout">
          <LibrarySidebar entries={catalog} page={page} locale={locale} />
          <article className="knowledge-article">
            <header className="knowledge-heading">
              <p>{labelFor(categories, page.category, locale)}{page.date && ` - ${page.date}`}</p>
              <h1>{page.title}</h1>
              <div>{page.description}</div>
            </header>
            <div className="article-layout knowledge-reading">
              <div className="prose" dangerouslySetInnerHTML={{ __html: page.html }} />
              <aside className="article-rail" />
            </div>
            <nav className="article-topics" aria-label={english ? "Article topics" : "Chủ đề bài viết"}>
              {page.topics.map((id) => <a key={id} href={`${english ? "/en" : ""}/search/?topic=${id}`}>{labelFor(topics, id, locale)}</a>)}
            </nav>
          </article>
        </main>
    </>
  );
}
