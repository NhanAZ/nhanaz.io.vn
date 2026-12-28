import { useEffect, useState } from "react";
import { Button } from "./ui/button.jsx";
import { Search, Menu, Moon, Sun, ArrowUp, ArrowUpRight, Globe2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog.jsx";
import { SiteSearch } from "./content-search.jsx";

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
    if (window.location.pathname.endsWith("/search/")) {
      const current = new URLSearchParams(window.location.search);
      for (const key of ["category", "topic", "sort"]) {
        if (current.has(key)) target.searchParams.set(key, current.get(key));
      }
    }

    const targetPath = target.pathname + target.search + target.hash;
    event.currentTarget.href = targetPath;
    window.storeLanguageReadingPosition?.(targetPath);
  };

  return (
    <Button
      asChild
      variant="ghost"
      className="language-switch toolbar-button"
    >
      <a
        href={alternatePath}
        hrefLang={isEnglish ? "vi" : "en"}
        lang={isEnglish ? "vi" : "en"}
        aria-label={query.text}
        onClick={handleClick}
      >
        <Globe2 size={17} /> {query.label}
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
      className="theme-switch toolbar-button"
      type="button"
      data-active-theme={theme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      onClick={toggleTheme}
    >
      <Moon size={19} /><Sun size={20} />
    </Button>
  );
}

function SearchLauncher({ en, archive }) {
  const [open, setOpen] = useState(false);
  const label = en ? "Search" : "Tìm kiếm";
  const launch = () => {
    if (archive) document.querySelector("[data-site-search]")?.focus();
    else setOpen(true);
  };
  useEffect(() => {
    function shortcut(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        launch();
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [archive]);
  return <Dialog open={open} onOpenChange={setOpen}>
    <Button variant="outline" className="search-launch" onClick={launch} aria-label={label} aria-keyshortcuts="Control+k Meta+k">
      <Search size={17}/><span>{label}...</span><kbd>Ctrl K</kbd>
    </Button>
    <DialogContent className="search-panel" closeLabel={en ? "Close" : "Đóng"} aria-describedby={undefined}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        document.querySelector(".search-launch")?.focus();
      }}>
      <DialogTitle>{label}</DialogTitle>
      <SiteSearch locale={en ? "en" : "vi"}/>
    </DialogContent>
  </Dialog>;
}

function SiteHeader({ isEnglish: en, alternatePath, archive, home }) {
  const base = en ? "/en" : "";
  const menu = en ? "Menu" : "Điều hướng";
  const links = [
    [base + "/", en ? "Home" : "Trang chủ", home],
    [base + "/search/", en ? "Archive" : "Kho bài viết", archive],
    [en ? "/en/posts/about-nhanaz/" : "/posts/gioi-thieu/", en ? "About" : "Về mình", /\/(gioi-thieu|about-nhanaz)\/$/.test(alternatePath)],
    [base + "/contact/", en ? "Contact" : "Liên hệ", alternatePath.endsWith("/contact/")],
  ].map(([href, label, current]) => <a key={href} href={href} aria-current={current ? "page" : undefined}>{label}</a>);
  return <>
    <a className="skip-link" href="#main">{en ? "Skip navigation" : "Bỏ qua điều hướng"}</a>
    <header className="site-header">
      <div className="shell masthead">
        <a className="wordmark" href={base + "/"}>
          <img src="/assets/favicon.svg?v=20260630-29" width="33" height="33" alt="" />NhanAZ
        </a>
        <nav className="main-links" aria-label={menu}>{links}</nav>
        <div className="site-nav">
          <SearchLauncher en={en} archive={archive} />
          <ThemeSwitch isEnglish={en} />
          <LanguageSwitch isEnglish={en} alternatePath={alternatePath}/>
          <Dialog>
            <DialogTrigger asChild><Button variant="ghost" size="icon" className="menu-button" aria-label={menu}><Menu size={22}/></Button></DialogTrigger>
            <DialogContent className="menu-panel" closeLabel={en ? "Close" : "Đóng"} aria-describedby={undefined}>
              <DialogTitle>{menu}</DialogTitle>
              <nav>{links}</nav>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  </>;
}

function SiteFooter({ isEnglish: en }) {
  return <footer className="site-footer shell">
    <div>
      <p>{en ? "Keeping what I learn and make." : "Cất lại những điều mình đã học và làm."}</p>
      <a href="mailto:itsnhanaz@gmail.com">{en ? "Get in touch" : "Liên hệ"} <ArrowUpRight size={16}/></a>
    </div>
    <div>
      <span>© <span data-year>2026</span> NhanAZ</span>
      <a href={en ? "/en/privacy/" : "/privacy/"}>{en ? "Privacy" : "Riêng tư"}</a>
      <a href={en ? "/en/developers/" : "/developers/"}>{en ? "Developer resources" : "Tài nguyên developer"}</a>
      <a href="https://github.com/NhanAZ/nhanaz.io.vn">{en ? "Source repo" : "Mã nguồn"} <ArrowUpRight size={14}/></a>
      <a href="#main">{en ? "Back to top" : "Lên đầu trang"} <ArrowUp size={15}/></a>
    </div>
  </footer>;
}

export function SiteShell({ children, ...props }) {
  return <>
    <SiteHeader {...props} />
    {children}
    <SiteFooter isEnglish={props.isEnglish}/>
  </>;
}
