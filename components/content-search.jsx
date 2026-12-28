import { themeInit } from "../lib/theme.js";
import { useEffect, useMemo, useRef, useState } from "react";
import Head from "next/head";
import { categories, topics, labelFor, prepareSearch, searchPrepared } from "../lib/taxonomy.js";
import { FilterSelect } from "./filter-select.jsx";
import { Input } from "./ui/input.jsx";
import { Button } from "./ui/button.jsx";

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

export function SiteSearch({ locale }) {
  const en = locale === "en";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [topic, setTopic] = useState("");
  const [sort, setSort] = useState("relevance");
  const [resultsPage, setResultsPage] = useState(false);
  const [entries, setEntries] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const root = useRef(null);
  const input = useRef(null);
  useEffect(() => {
    if (window.location.pathname !== searchPath(locale)) return;
    setResultsPage(true);
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get("q") || "");
    setCategory(params.get("category") || "");
    setTopic(params.get("topic") || "");
    setSort(params.get("sort") || "relevance");
  }, [locale]);
  function load() {
    if (entries.length) return;
    setLoading(true);
    setFailed(false);
    loadCatalog().then(setEntries).catch(() => setFailed(true)).finally(() => setLoading(false));
  }
  const index = useMemo(() => prepareSearch(entries.filter((entry) => entry.locale === locale
    && (!category || entry.category === category) && (!topic || entry.topics.includes(topic)))),
  [entries, locale, category, topic]);
  const matches = useMemo(() => searchPrepared(index, query)
    .slice(0, 6).map(({ entry }) => entry), [index, query]);
  const show = open && Boolean(query.trim());
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (category) params.set("category", category);
  if (topic) params.set("topic", topic);
  if (sort !== "relevance") params.set("sort", sort);
  const fullUrl = searchPath(locale) + (params.size ? `?${params}` : "");
  const topicOptions = Object.keys(topics)
    .sort((a, b) => labelFor(topics, a, locale).localeCompare(labelFor(topics, b, locale), locale));
  function changeFilter(setter, value) {
    setter(value);
    setActive(-1);
    setOpen(false);
  }
  function onKeyDown(event) {
    if (event.key === "Escape") { setOpen(false); setActive(-1); }
    if (event.key === "Enter" && show && active >= 0 && matches[active]) {
      event.preventDefault();
      window.location.href = matches[active].url;
      return;
    }
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && matches.length && show) {
      event.preventDefault();
      setOpen(true);
      setActive((index) => event.key === "ArrowDown"
        ? (index + 1) % matches.length : (index <= 0 ? matches.length - 1 : index - 1));
    }
  }
  return (
    <section className="content-search" aria-label={en ? "Site search" : "Tìm kiếm toàn trang"}>
      <div className="content-search-inner" ref={root} onBlur={(event) => {
        if (!root.current?.contains(event.relatedTarget)) { setOpen(false); setActive(-1); }
      }}>
        <form role="search" className={resultsPage ? "has-sort" : undefined} action={searchPath(locale)}
          onFocusCapture={(event) => {
            if (event.target.closest(".filter-select")) { setOpen(false); setActive(-1); }
          }} onSubmit={(event) => {
          event.preventDefault();
          window.location.href = fullUrl;
        }}>
          <div className="site-search-query">
            <label htmlFor="site-search-input">{en ? "Search" : "Tìm kiếm"}</label>
            <Input ref={input} id="site-search-input" type="search" name="q" data-site-search
              autoComplete="off" placeholder={en ? "Search titles and topics..." : "Tìm tiêu đề, chủ đề..."}
              value={query} onFocus={() => { setOpen(true); load(); }} onKeyDown={onKeyDown}
              onChange={(event) => { setQuery(event.target.value); setActive(-1); setOpen(true); }}
              role="combobox" aria-expanded={show} aria-haspopup="listbox"
              aria-controls={show ? "site-search-options" : undefined}
              aria-activedescendant={show && active >= 0 ? `search-option-${active}` : undefined}
              aria-autocomplete="list" />
          </div>
          <FilterSelect label={en ? "Category" : "Danh mục"} value={category}
            onChange={(value) => { changeFilter(setCategory, value); setTopic(""); }}
            options={[{ value: "", label: en ? "All categories" : "Mọi danh mục" },
              ...Object.keys(categories).map((id) => ({ value: id, label: labelFor(categories, id, locale) }))]} />
          <FilterSelect label={en ? "Topic" : "Chủ đề"} value={topic}
            onChange={(value) => changeFilter(setTopic, value)}
            options={[{ value: "", label: en ? "All topics" : "Mọi chủ đề" },
              ...topicOptions.map((id) => ({ value: id, label: labelFor(topics, id, locale) }))]} />
          {resultsPage && <FilterSelect label={en ? "Sort by" : "Sắp xếp"} value={sort}
            onChange={(value) => { setSort(value); setActive(-1); }}
            options={[
              { value: "relevance", label: en ? "Relevance" : "Phù hợp" },
              { value: "newest", label: en ? "Newest" : "Mới nhất" },
              { value: "oldest", label: en ? "Oldest" : "Cũ nhất" },
              { value: "title", label: en ? "Title" : "Tên A đến Z" },
            ]} />}
          <Button className="search-submit" type="submit">{en ? "View results" : "Xem kết quả"} <span aria-hidden="true">→</span></Button>
        </form>
        {show && (
          <div className="search-dropdown">
            <div id="site-search-options" role="listbox" aria-label={en ? "Suggestions" : "Gợi ý tìm kiếm"}>
              {matches.map((entry, index) => (
                <a key={entry.url} id={`search-option-${index}`} role="option" aria-selected={active === index}
                  href={entry.url} className="search-option">
                  <span>{labelFor(categories, entry.category, locale)}</span>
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

function readFilters() {
  const params = new URLSearchParams(window.location.search);
  return { q: params.get("q") || "", category: params.get("category") || "",
    topic: params.get("topic") || "", sort: params.get("sort") || "relevance" };
}

function SearchResults({ entries, locale }) {
  const en = locale === "en";
  const [filters, setFilters] = useState({ q: "", category: "", topic: "", sort: "relevance" });
  const [fullCatalog, setFullCatalog] = useState(null);
  const [searchFailed, setSearchFailed] = useState(false);
  useEffect(() => {
    const sync = () => setFilters(readFilters());
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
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
  const index = useMemo(() => prepareSearch(searchableEntries.filter((entry) => entry.locale === locale
    && (!filters.category || entry.category === filters.category)
    && (!filters.topic || entry.topics.includes(filters.topic)))), [searchableEntries, locale, filters.category, filters.topic]);
  let results = searchPrepared(index, filters.q);
  if (filters.sort === "newest" || filters.sort === "oldest") {
    results = [...results].sort((a, b) => (filters.sort === "newest" ? -1 : 1)
      * a.entry.date.localeCompare(b.entry.date) || a.entry.title.localeCompare(b.entry.title, locale));
  } else if (filters.sort === "title") {
    results = [...results].sort((a, b) => a.entry.title.localeCompare(b.entry.title, locale));
  }
  const active = filters.q || filters.category || filters.topic || filters.sort !== "relevance";
  return (
    <section className="collection-explorer" aria-label={en ? "Search results" : "Kết quả tìm kiếm"}>
      <div className="explorer-summary">
        <p role="status">{en ? `${results.length} results` : `${results.length} kết quả`}</p>
        {active && <a href={searchPath(locale)}>{en ? "Clear filters" : "Xóa bộ lọc"}</a>}
      </div>
      {searchFailed && filters.q && <p role="status" className="explorer-empty">
        {en ? "Full-text search is unavailable. Titles and topics still work." : "Chưa tìm được trong toàn bài. Vẫn có thể tìm theo tiêu đề và chủ đề."}
      </p>}
      {results.length ? <div className="explorer-results">
        {results.map(({ entry }) => <a key={entry.url} href={entry.url} className="explorer-result">
          <span className="explorer-result-meta">{labelFor(categories, entry.category, locale)}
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
    <Head>
      <meta name="theme-color" content="#ffffff" />
      <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      <title>{en ? "Search - NhanAZ" : "Tìm kiếm - NhanAZ"}</title>
      <meta name="robots" content="noindex, follow" />
    </Head>
    <main id="main" className="shell collection-page">
      <header className="collection-page-heading">
        <h1>{en ? "Search" : "Tìm kiếm"}</h1>
        <p>{en ? "Find articles, notes and pages across the site." : "Tìm bài viết, ghi chép và các trang trên website."}</p>
      </header>
      <SiteSearch locale={locale} />
      <SearchResults entries={entries} locale={locale} />
    </main>
  </>;
}
