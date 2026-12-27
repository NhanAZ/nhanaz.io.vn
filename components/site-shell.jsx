import { useEffect, useState } from "react";
import { Button } from "./ui/button.jsx";
import { Input } from "./ui/input.jsx";

function LanguageSwitch({ isEnglish, alternatePath }) {
  const query = isEnglish
    ? { text: "Read this page in Vietnamese", label: "VI" }
    : { text: "Đọc trang này bằng tiếng Anh", label: "EN" };

  const handleClick = (event) => {
    const target = new URL(alternatePath, window.location.origin);
    const searchInput = document.querySelector("[data-site-search]");
    const searchQuery = searchInput?.value.trim()
      || new URLSearchParams(window.location.search).get("q")?.trim()
      || "";

    target.searchParams.delete("q");
    if (searchQuery) target.searchParams.set("q", searchQuery);

    const targetPath = target.pathname + target.search + target.hash;
    event.currentTarget.href = targetPath;
    window.storeLanguageReadingPosition?.(targetPath);
  };

  return (
    <Button
      asChild
      variant="ghost"
      className="language-switch grid min-h-12 place-items-center p-0 text-sm font-bold tracking-[0.06em] text-ink transition-colors duration-150 hover:bg-transparent hover:text-muted max-[740px]:min-h-12"
    >
      <a
        href={alternatePath}
        hrefLang={isEnglish ? "vi" : "en"}
        lang={isEnglish ? "vi" : "en"}
        aria-label={query.text}
        onClick={handleClick}
      >
        {query.label}
      </a>
    </Button>
  );
}

function ThemeSwitch({ isEnglish }) {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const root = document.documentElement;
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
    const syncTheme = () => {
      setTheme(root.dataset.theme === "dark" ? "dark" : "light");
    };
    const syncSystemTheme = () => {
      let storedTheme = null;
      try {
        storedTheme = window.localStorage.getItem("nhanaz-color-theme");
      } catch {}
      if (storedTheme === "light" || storedTheme === "dark") return;

      const nextTheme = systemTheme.matches ? "dark" : "light";
      root.dataset.theme = nextTheme;
      root.style.colorScheme = nextTheme;
      document.querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", nextTheme === "dark" ? "#11110f" : "#ffffff");
      window.dispatchEvent(new CustomEvent("site:theme-change", {
        detail: { theme: nextTheme },
      }));
    };

    syncTheme();
    window.addEventListener("site:theme-change", syncTheme);
    if (typeof systemTheme.addEventListener === "function") {
      systemTheme.addEventListener("change", syncSystemTheme);
    } else {
      systemTheme.addListener?.(syncSystemTheme);
    }
    window.requestAnimationFrame(() => root.classList.add("theme-transition-ready"));
    return () => {
      window.removeEventListener("site:theme-change", syncTheme);
      if (typeof systemTheme.removeEventListener === "function") {
        systemTheme.removeEventListener("change", syncSystemTheme);
      } else {
        systemTheme.removeListener?.(syncSystemTheme);
      }
    };
  }, []);

  const isDark = theme === "dark";
  const label = isEnglish
    ? (isDark ? "Switch to light theme" : "Switch to dark theme")
    : (isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối");

  const toggleTheme = () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    const root = document.documentElement;

    root.dataset.theme = nextTheme;
    root.style.colorScheme = nextTheme;
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", nextTheme === "dark" ? "#11110f" : "#ffffff");

    try {
      window.localStorage.setItem("nhanaz-color-theme", nextTheme);
    } catch {}

    window.dispatchEvent(new CustomEvent("site:theme-change", {
      detail: { theme: nextTheme },
    }));
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className="theme-switch grid min-h-[76px] w-9 min-w-9 self-stretch place-items-center border-0 bg-transparent p-0 text-ink transition-opacity duration-[var(--motion-fast)] hover:bg-transparent hover:opacity-70 focus-visible:ring-0 focus-visible:[&>span]:shadow-[0_0_0_3px_var(--line)] active:opacity-50 max-[740px]:min-h-12"
      type="button"
      data-active-theme={theme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      onClick={toggleTheme}
    >
      <span
        className={isDark
          ? "block size-[18px] bg-paper transition-colors duration-[260ms]"
          : "block size-[18px] bg-ink transition-colors duration-[260ms]"}
        aria-hidden="true"
      />
    </Button>
  );
}

function SiteHeader({ isEnglish, alternatePath }) {
  return (
    <>
      <a className="skip-link" href="#main">
        {isEnglish ? "Skip navigation" : "Bỏ qua điều hướng"}
      </a>
      <header className="site-header shell sticky top-0 z-20 flex min-h-[76px] items-center justify-between border-b border-line bg-paper-glass backdrop-blur-[12px] max-[740px]:static max-[740px]:min-h-0">
        <a
          className="brand flex items-center gap-[13px] text-sm font-bold tracking-[0.04em] text-ink transition-transform duration-[var(--motion-fast)] hover:-translate-y-px max-[740px]:min-h-12"
          href={isEnglish ? "/en/" : "/"}
          aria-label={isEnglish ? "nhanaz.io.vn - Home" : "nhanaz.io.vn - Trang chủ"}
        >
          <img
            className="size-[34px] object-contain"
            src="/assets/favicon.svg?v=20260630-29"
            alt=""
            aria-hidden="true"
          />
          <span>nhanaz.io.vn</span>
        </a>
        <nav
          className="site-nav ml-auto flex self-stretch items-center gap-[clamp(16px,2vw,28px)] max-[740px]:gap-3"
          aria-label={isEnglish ? "Theme and language options" : "Tùy chọn giao diện và ngôn ngữ"}
        >
          <LanguageSwitch isEnglish={isEnglish} alternatePath={alternatePath} />
          <ThemeSwitch isEnglish={isEnglish} />
        </nav>
      </header>
    </>
  );
}

function SiteSearch({ isEnglish }) {
  const label = isEnglish ? "Search" : "Tìm kiếm";
  const placeholder = isEnglish
    ? "Search writing and topics..."
    : "Tìm bài viết, chủ đề, từ khóa...";

  return (
    <section
      className="site-search shell relative z-10 grid grid-cols-[minmax(240px,0.72fr)_minmax(0,1fr)] items-start gap-[22px] border-b border-line bg-paper-glass py-[14px] max-[740px]:grid-cols-1 max-[740px]:gap-[14px]"
      aria-label={isEnglish ? "Site-wide search" : "Tìm kiếm toàn trang"}
    >
      <form
        className="site-search-box grid min-w-0 grid-cols-[minmax(0,1fr)_42px] gap-2"
        role="search"
        data-site-search-form
        toolname={isEnglish ? undefined : "search_nhanaz_site"}
        tooldescription={isEnglish
          ? "Search public writing, projects, and notes on nhanaz.io.vn."
          : "Tìm kiếm bài viết, dự án và ghi chép public trên nhanaz.io.vn."}
      >
        <label
          className="col-span-2 text-[11px] font-bold tracking-[0.08em] text-muted"
          htmlFor="site-search-input"
        >
          {label}
        </label>
        <Input
          className="col-start-1 row-start-2 min-h-[42px] w-full px-3 py-[9px] text-ink placeholder:text-placeholder focus-visible:border-ink"
          id="site-search-input"
          name="query"
          type="search"
          autoComplete="off"
          placeholder={placeholder}
          toolparamdescription={isEnglish
            ? "The keyword to search across public content on nhanaz.io.vn."
            : "Từ khóa cần tìm trong nội dung công khai trên nhanaz.io.vn."}
          data-site-search
        />
        <Button
          className="site-search-submit col-start-2 row-start-2 size-[42px] p-0"
          type="submit"
          aria-label={isEnglish ? "Open first result" : "Mở kết quả đầu tiên"}
          data-site-search-submit
          disabled
        >
          →
        </Button>
      </form>
      <div className="site-search-results" data-site-search-results hidden />
    </section>
  );
}

function CollectionNav({ isEnglish }) {
  const prefix = isEnglish ? "/en" : "";
  return (
    <nav className="collection-nav shell" aria-label={isEnglish ? "Content collections" : "Kho nội dung"}>
      <a href={prefix + "/wiki/"}>Wiki</a>
      <a href={prefix + "/docs/"}>Docs</a>
      <a href={prefix + "/blog/"}>Blog</a>
    </nav>
  );
}

function SiteFooter({ isEnglish }) {
  return (
    <footer className="site-footer shell mt-0 bg-inverse-bg text-inverse-text">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-9 px-12 py-16 max-[700px]:grid-cols-1 max-[700px]:gap-6 max-[700px]:px-7 max-[700px]:py-[52px]">
        <p className="footer-title m-0 max-w-[700px] text-[clamp(28px,3.2vw,36px)] font-medium leading-[1.05] tracking-[-0.05em] max-[700px]:max-w-[420px] max-[700px]:text-[30px]">
          {isEnglish ? "Keeping what I learn and make." : "Cất lại những điều mình đã học và làm."}
        </p>
        <a
          className="footer-email justify-self-start border-b border-inverse-text pb-[6px] text-xs font-bold tracking-[0.04em] transition-colors hover:text-inverse-hover"
          href="mailto:itsnhanaz@gmail.com"
        >
          {isEnglish ? "Get in touch ↗" : "Liên hệ ↗"}
        </a>
      </div>
      <div className="footer-meta flex justify-between gap-5 border-t border-inverse-line px-12 py-[17px] text-xs font-bold tracking-[0.1em] text-inverse-muted max-[700px]:flex-col max-[700px]:px-7 max-[700px]:py-[18px]">
        <a href={isEnglish ? "/en/privacy/" : "/privacy/"}>
          {isEnglish ? "Privacy" : "Riêng tư"}
        </a>
        <a href={isEnglish ? "/en/developers/" : "/developers/"}>
          {isEnglish ? "Developer resources" : "Tài nguyên developer"}
        </a>
        <a href="https://github.com/NhanAZ/nhanaz.io.vn">
          {isEnglish ? "Source repo ↗" : "Mã nguồn ↗"}
        </a>
        <span>© <span data-year>2026</span> NhanAZ</span>
        <span>Set in Space Grotesk</span>
        <a href="#main">{isEnglish ? "Back to top ↑" : "Lên đầu trang ↑"}</a>
      </div>
    </footer>
  );
}

export function SiteShell({ isEnglish, alternatePath, children }) {
  return (
    <>
      <SiteHeader isEnglish={isEnglish} alternatePath={alternatePath} />
      <CollectionNav isEnglish={isEnglish} />
      <SiteSearch isEnglish={isEnglish} />
      {children}
      <SiteFooter isEnglish={isEnglish} />
    </>
  );
}
