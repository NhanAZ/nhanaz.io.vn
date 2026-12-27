import { useEffect, useMemo, useRef, useState } from "react";
import Head from "next/head";
import { categories, topics, labelFor, prepareSearch, searchPrepared } from "../lib/taxonomy.js";

const kindLabels = {
  wiki: { vi: "Wiki", en: "Wiki" }, docs: { vi: "Docs", en: "Docs" },
  blog: { vi: "Blog", en: "Blog" }, page: { vi: "Trang", en: "Page" },
};
let catalogRequest;
function loadCatalog() {
  if (!catalogRequest) {
    catalogRequest = fetch("/search-index.json").then((response) => {
      if (!response.ok) throw new Error("Search index unavailable");
      return response.json();
    }).catch((error) => { catalogRequest = null; throw error; });
  }
  return catalogRequest;
}

const searchPath = (locale) => locale === "en" ? "/en/search/" : "/search/";
const kindLabel = (kind, locale) => labelFor(kindLabels, kind, locale);

export function SiteSearch({ locale }) {
  const en = locale === "en";
  const [query, setQuery] = useState("");
  const [entries, setEntries] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const root = useRef(null);
  const input = useRef(null);
  function load() {
    if (entries.length) return;
    setLoading(true);
    setFailed(false);
    loadCatalog().then(setEntries).catch(() => setFailed(true)).finally(() => setLoading(false));
  }
  const index = useMemo(() => prepareSearch(entries.filter((entry) => entry.locale === locale)), [entries, locale]);
  const matches = useMemo(() => searchPrepared(index, query)
    .slice(0, 6).map(({ entry }) => entry), [index, query]);
  const show = open && Boolean(query.trim());
  const fullUrl = searchPath(locale) + "?q=" + encodeURIComponent(query.trim());
  function onKeyDown(event) {
    if (event.key === "Escape") { setOpen(false); setActive(-1); }
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && matches.length && query.trim()) {
      event.preventDefault();
      setOpen(true);
      setActive((index) => event.key === "ArrowDown"
        ? (index + 1) % matches.length : (index <= 0 ? matches.length - 1 : index - 1));
    }
  }
  return (
    <section className="site-search shell content-search" aria-label={en ? "Site search" : "Tìm kiếm toàn trang"}>
      <div className="content-search-inner" ref={root} onBlur={(event) => {
        if (!root.current?.contains(event.relatedTarget)) { setOpen(false); setActive(-1); }
      }}>
        <form role="search" action={searchPath(locale)} onSubmit={(event) => {
          event.preventDefault();
          if (active >= 0 && show && matches[active]) window.location.href = matches[active].url;
          else window.location.href = fullUrl;
        }}>
          <label htmlFor="site-search-input">{en ? "Search" : "Tìm kiếm"}</label>
          <div className="content-search-field">
            <input ref={input} id="site-search-input" type="search" name="q" data-site-search
              autoComplete="off" placeholder={en ? "Search titles and topics..." : "Tìm tiêu đề, chủ đề..."}
              value={query} onFocus={() => { setOpen(true); load(); }} onKeyDown={onKeyDown}
              onChange={(event) => { setQuery(event.target.value); setActive(-1); setOpen(true); }}
              role="combobox" aria-expanded={show} aria-haspopup="listbox"
              aria-controls={show ? "site-search-options" : undefined}
              aria-activedescendant={show && active >= 0 ? `search-option-${active}` : undefined}
              aria-autocomplete="list" />
            <button type="submit" disabled={!query.trim()} aria-label={en ? "Show search results" : "Xem kết quả tìm kiếm"}>→</button>
          </div>
        </form>
        {show && (
          <div className="search-dropdown">
            <div id="site-search-options" role="listbox" aria-label={en ? "Suggestions" : "Gợi ý tìm kiếm"}>
              {matches.map((entry, index) => (
                <a key={entry.url} id={`search-option-${index}`} role="option" aria-selected={active === index}
                  href={entry.url} className="search-option">
                  <span>{kindLabel(entry.kind, locale)} - {labelFor(categories, entry.category, locale)}</span>
                  <strong>{entry.title}</strong>
                </a>
              ))}
            </div>
            {!matches.length && <p role="status">{loading ? (en ? "Loading search..." : "Đang tải tìm kiếm...") : failed
              ? (en ? "Search could not load. Open full results to try again." : "Chưa tải được tìm kiếm. Hãy mở trang kết quả.")
              : (en ? "No matches. Try a shorter query." : "Chưa có kết quả. Thử từ khóa ngắn hơn.")}</p>}
            <a className="search-all-link" href={fullUrl}>{en ? "See all results" : "Xem tất cả kết quả"} →</a>
          </div>
        )}
      </div>
    </section>
  );
}

function readFilters(defaultSort) {
  const params = new URLSearchParams(window.location.search);
  return { q: params.get("q") || "", category: params.get("category") || "",
    topic: params.get("topic") || "", kind: params.get("kind") || "", sort: params.get("sort") || defaultSort };
}

export function CollectionExplorer({ entries, locale, kind = "", searchPage = false }) {
  const en = locale === "en";
  const defaultSort = searchPage ? "relevance" : "featured";
  const empty = { q: "", category: "", topic: "", kind: "", sort: defaultSort };
  const [filters, setFilters] = useState(empty);
  const [fullCatalog, setFullCatalog] = useState(null);
  const [searchFailed, setSearchFailed] = useState(false);
  useEffect(() => {
    const sync = () => setFilters(readFilters(defaultSort));
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [defaultSort]);
  useEffect(() => {
    if (!filters.q.trim() || fullCatalog) return;
    let active = true;
    loadCatalog().then((data) => { if (active) setFullCatalog(data); })
      .catch(() => { if (active) setSearchFailed(true); });
    return () => { active = false; };
  }, [filters.q, fullCatalog]);
  const searchableEntries = useMemo(() => {
    if (!fullCatalog) return entries;
    const byUrl = new Map(fullCatalog.map((entry) => [entry.url, entry]));
    return entries.map((entry) => byUrl.get(entry.url) || entry);
  }, [entries, fullCatalog]);
  function update(changes) {
    const next = { ...filters, ...changes };
    setFilters(next);
    const url = new URL(window.location.href);
    for (const key of Object.keys(empty)) {
      if (next[key] && next[key] !== empty[key]) url.searchParams.set(key, next[key]);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(window.history.state, "", url);
  }
  const available = entries.filter((entry) => entry.locale === locale && (!kind || entry.kind === kind)
    && (searchPage || !entry.url.endsWith(`/${kind}/`)));
  const kindEntries = available.filter((entry) => !searchPage || !filters.kind || entry.kind === filters.kind);
  const index = useMemo(() => prepareSearch(searchableEntries.filter((entry) => entry.locale === locale
    && (!kind || entry.kind === kind) && (searchPage || !entry.url.endsWith(`/${kind}/`))
    && (!searchPage || !filters.kind || entry.kind === filters.kind))),
  [searchableEntries, locale, kind, searchPage, filters.kind]);
  const ranked = searchPrepared(index, filters.q);
  const categoryCounts = new Map();
  const topicMatches = ranked.filter(({ entry }) => !filters.topic || entry.topics.includes(filters.topic));
  topicMatches.forEach(({ entry }) => categoryCounts.set(entry.category, (categoryCounts.get(entry.category) || 0) + 1));
  const topicIds = [...new Set(kindEntries.filter((entry) => !filters.category || entry.category === filters.category)
    .flatMap((entry) => entry.topics))].sort((a, b) => labelFor(topics, a, locale).localeCompare(labelFor(topics, b, locale), locale));
  let results = ranked.filter(({ entry }) => (!filters.category || entry.category === filters.category)
    && (!filters.topic || entry.topics.includes(filters.topic)));
  if (filters.sort === "newest" || filters.sort === "oldest") {
    results = [...results].sort((a, b) => (filters.sort === "newest" ? -1 : 1)
      * a.entry.date.localeCompare(b.entry.date) || a.entry.title.localeCompare(b.entry.title, locale));
  } else if (filters.sort === "title") {
    results = [...results].sort((a, b) => a.entry.title.localeCompare(b.entry.title, locale));
  } else if (filters.sort === "featured" && !filters.q) {
    results = [...results].sort((a, b) => b.entry.priority - a.entry.priority
      || b.entry.date.localeCompare(a.entry.date) || a.entry.title.localeCompare(b.entry.title, locale));
  }
  const active = filters.q || filters.category || filters.topic || filters.kind || filters.sort !== defaultSort;
  return (
    <section className="collection-explorer" aria-label={en ? "Browse and filter" : "Duyệt và lọc"}>
      <div className="explorer-controls">
        <label className="explorer-query">
          <span>{en ? "Filter by keyword" : "Lọc theo từ khóa"}</span>
          <input type="search" value={filters.q} placeholder={en ? "Title, topic or keyword" : "Tiêu đề, chủ đề hoặc từ khóa"}
            onChange={(event) => update({ q: event.target.value })} />
        </label>
        {searchPage && <label><span>{en ? "Content type" : "Loại nội dung"}</span>
          <select value={filters.kind} onChange={(event) => update({ kind: event.target.value, category: "", topic: "" })}>
            <option value="">{en ? "All types" : "Mọi loại"}</option>
            {Object.keys(kindLabels).map((id) => <option key={id} value={id}>{kindLabel(id, locale)}</option>)}
          </select></label>}
        <label><span>{en ? "Topic" : "Chủ đề"}</span>
          <select value={filters.topic} onChange={(event) => update({ topic: event.target.value })}>
            <option value="">{en ? "All topics" : "Mọi chủ đề"}</option>
            {topicIds.map((id) => <option key={id} value={id}>{labelFor(topics, id, locale)}</option>)}
          </select></label>
        <label><span>{en ? "Sort by" : "Sắp xếp"}</span>
          <select value={filters.sort} onChange={(event) => update({ sort: event.target.value })}>
            <option value={defaultSort}>{searchPage ? (en ? "Relevance" : "Phù hợp") : (en ? "Featured" : "Ưu tiên")}</option>
            <option value="newest">{en ? "Newest" : "Mới nhất"}</option>
            <option value="oldest">{en ? "Oldest" : "Cũ nhất"}</option>
            <option value="title">{en ? "Title" : "Tên A đến Z"}</option>
          </select></label>
      </div>
      <div className="category-filters" role="group" aria-label={en ? "Categories" : "Danh mục"}>
        <button type="button" aria-pressed={!filters.category} onClick={() => update({ category: "", topic: "" })}>
          {en ? "All" : "Tất cả"} ({topicMatches.length})
        </button>
        {Object.keys(categories).filter((id) => categoryCounts.has(id) || filters.category === id).map((id) => (
          <button type="button" key={id} aria-pressed={filters.category === id}
            onClick={() => update({ category: id, topic: "" })}>
            {labelFor(categories, id, locale)} ({categoryCounts.get(id) || 0})
          </button>
        ))}
      </div>
      <div className="explorer-summary">
        <p role="status">{en ? `${results.length} results` : `${results.length} kết quả`}</p>
        {active && <button type="button" onClick={() => update(empty)}>{en ? "Clear filters" : "Xóa bộ lọc"}</button>}
      </div>
      {searchFailed && filters.q && <p role="status" className="explorer-empty">
        {en ? "Full-text search is unavailable. Titles and topics still work." : "Chưa tìm được trong toàn bài. Vẫn có thể tìm theo tiêu đề và chủ đề."}
      </p>}
      {results.length ? <div className="explorer-results">
        {results.map(({ entry }) => <a key={entry.url} href={entry.url} className="explorer-result">
          <span className="explorer-result-meta">{kindLabel(entry.kind, locale)} - {labelFor(categories, entry.category, locale)}
            {entry.date && ` - ${entry.date}`}</span>
          <strong>{entry.title} <span aria-hidden="true">↗</span></strong>
          <span>{entry.description}</span>
          <span className="explorer-result-topics">{entry.topics.map((id) => labelFor(topics, id, locale)).join(" · ")}</span>
        </a>)}
      </div> : <p className="explorer-empty">{en ? "No results. Try another keyword or clear the filters." : "Không có kết quả. Thử từ khóa khác hoặc xóa bộ lọc."}</p>}
    </section>
  );
}

export function SearchPage({ entries, locale }) {
  const en = locale === "en";
  return <>
    <Head><title>{en ? "Search" : "Tìm kiếm"} - NhanAZ</title><meta name="robots" content="noindex, follow" /></Head>
    <main id="main" className="shell collection-page">
      <header className="collection-page-heading">
        <h1>{en ? "Search" : "Tìm kiếm"}</h1>
        <p>{en ? "Find writing, wiki pages and guides across the site." : "Tìm bài viết, trang Wiki và hướng dẫn trên website."}</p>
      </header>
      <CollectionExplorer entries={entries} locale={locale} searchPage />
    </main>
  </>;
}

export function BlogIndex({ entries, locale }) {
  const en = locale === "en";
  return <main id="main" className="shell collection-page">
    <header className="collection-page-heading">
      <h1>Blog</h1>
      <p>{en ? "Technical notes, personal stories and other writing." : "Ghi chép kỹ thuật, chuyện cá nhân và những bài viết khác."}</p>
    </header>
    <CollectionExplorer entries={entries} locale={locale} kind="blog" />
  </main>;
}
