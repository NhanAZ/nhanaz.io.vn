document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

const isEnglish = document.documentElement.lang.toLowerCase().startsWith("en");

const initAgentModeView = () => {
  if (new URLSearchParams(window.location.search).get("mode") !== "agent") {
    return false;
  }

  const copy = isEnglish
    ? {
      title: "Agent view - nhanaz.io.vn",
      heading: "Read-only agent view",
      intro: "This view routes agents to the canonical machine-readable sources for the personal archive.",
      limits: "The site has no account, authentication flow, or endpoint for changing content. The OpenAPI document covers static resources and a small public page-view counter.",
      links: [
        ["Short context", "/llms.txt"],
        ["Full context", "/llms-full.txt"],
        ["Agent guidance", "/agent.md"],
        ["Developer resources", "/developers.md"],
        ["Read-only OpenAPI", "/openapi.json"],
        ["ARD catalog", "/.well-known/ai-catalog.json"],
        ["Agent Skills index", "/.well-known/agent-skills/index.json"],
        ["Canonical sitemap", "/sitemap.xml"],
        ["Source repository", "https://github.com/NhanAZ/nhanaz.io.vn"],
      ],
    }
    : {
      title: "Góc agent - nhanaz.io.vn",
      heading: "Góc đọc cho agent",
      intro: "Trang này định tuyến agent tới các nguồn máy đọc chuẩn của website cá nhân.",
      limits: "Website không có tài khoản, luồng xác thực hay endpoint sửa nội dung. OpenAPI mô tả tài nguyên tĩnh và một endpoint công khai đếm lượt đọc.",
      links: [
        ["Ngữ cảnh ngắn", "/llms.txt"],
        ["Ngữ cảnh đầy đủ", "/llms-full.txt"],
        ["Hướng dẫn cho agent", "/agent.md"],
        ["Tài liệu developer", "/developers.md"],
        ["OpenAPI chỉ đọc", "/openapi.json"],
        ["ARD catalog", "/.well-known/ai-catalog.json"],
        ["Agent Skills index", "/.well-known/agent-skills/index.json"],
        ["Sitemap chuẩn", "/sitemap.xml"],
        ["Repository nguồn", "https://github.com/NhanAZ/nhanaz.io.vn"],
      ],
    };

  document.title = copy.title;
  document.body.innerHTML = `
    <main class="shell" style="max-width: 52rem; margin: 4rem auto; padding: 0 1.25rem;">
      <p>${copy.heading}</p>
      <h1>${copy.title}</h1>
      <p>${copy.intro}</p>
      <p>${copy.limits}</p>
      <nav aria-label="${copy.heading}">
        <ul>${copy.links.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join("")}</ul>
      </nav>
    </main>`;
  document.documentElement.dataset.agentView = "true";
  return true;
};
const ARTICLE_COMMENTS_CONFIG = {
  repo: "NhanAZ/nhanaz.io.vn",
  repoId: "R_kgDOMOlsIA",
  category: "General",
  categoryId: "DIC_kwDOMOlsIM4DA7S2",
  themes: {
    light: "https://nhanaz.io.vn/assets/css/giscus.css?v=20260711-02",
    dark: "https://nhanaz.io.vn/assets/css/giscus-dark.css?v=20260711-01",
  },
};

const getArticleCommentsTheme = () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  return window.location.protocol === "https:"
    ? ARTICLE_COMMENTS_CONFIG.themes[theme]
    : theme;
};

const LANGUAGE_READING_POSITION_KEY = "nhanaz-language-reading-position";
const LANGUAGE_READING_POSITION_TTL = 2 * 60 * 1000;

const getCurrentHashId = () => {
  const encodedId = window.location.hash.slice(1);

  try {
    return decodeURIComponent(encodedId);
  } catch {
    return encodedId;
  }
};

const pushHashIfChanged = (id) => {
  if (!id || getCurrentHashId() === id) {
    return;
  }

  history.pushState(null, "", `${location.pathname}${location.search}#${id}`);
};

const clampReadingProgress = (value) => Number.isFinite(value)
  ? Math.min(1, Math.max(0, value))
  : 0;

const getDocumentTop = (element) => element.getBoundingClientRect().top + window.scrollY;

const getReadingReferenceY = () => {
  const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom || 0;
  const preferred = window.innerHeight * 0.34;
  return Math.min(window.innerHeight - 24, Math.max(headerBottom + 32, preferred));
};

const getProseItems = (prose) => Array.from(prose.children)
  .filter((element) => element.getBoundingClientRect().height > 0);

const captureLanguageReadingPosition = (targetPath) => {
  const targetUrl = new URL(targetPath, window.location.origin);
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const referenceY = getReadingReferenceY();
  const anchorY = window.scrollY + referenceY;
  const state = {
    version: 1,
    createdAt: Date.now(),
    sourcePath: `${window.location.pathname}${window.location.search}`,
    targetPath: `${targetUrl.pathname}${targetUrl.search}`,
    referenceRatio: clampReadingProgress(referenceY / window.innerHeight),
    pageProgress: maxScroll ? clampReadingProgress(window.scrollY / maxScroll) : 0,
  };
  const prose = document.querySelector(".article-layout .prose");

  if (!prose) {
    return state;
  }

  const proseTop = getDocumentTop(prose);
  const proseBottom = proseTop + prose.getBoundingClientRect().height;

  if (anchorY < proseTop || anchorY > proseBottom) {
    return state;
  }

  const items = getProseItems(prose);
  const headings = items.filter((element) => element.matches("h2, h3"));
  let itemIndex = -1;
  let itemDistance = Number.POSITIVE_INFINITY;

  items.forEach((item, index) => {
    const top = getDocumentTop(item);
    const bottom = top + item.getBoundingClientRect().height;
    const distance = anchorY < top ? top - anchorY : (anchorY > bottom ? anchorY - bottom : 0);

    if (distance < itemDistance) {
      itemDistance = distance;
      itemIndex = index;
    }
  });

  const item = items[itemIndex];
  const itemTop = item ? getDocumentTop(item) : proseTop;
  const itemHeight = item?.getBoundingClientRect().height || 1;
  let sectionIndex = -1;

  headings.forEach((heading, index) => {
    if (getDocumentTop(heading) <= anchorY) {
      sectionIndex = index;
    }
  });

  const hashId = getCurrentHashId();
  const hashSectionIndex = hashId
    ? headings.findIndex((heading) => heading.id === hashId)
    : -1;
  const hashSectionTop = hashSectionIndex >= 0 ? getDocumentTop(headings[hashSectionIndex]) : 0;
  const hashSectionBottom = hashSectionIndex >= 0 && headings[hashSectionIndex + 1]
    ? getDocumentTop(headings[hashSectionIndex + 1])
    : proseBottom;
  const hashLead = Math.max(160, window.innerHeight * 0.6);
  const hashIsCurrent = hashSectionIndex >= 0
    && anchorY + hashLead >= hashSectionTop
    && anchorY < hashSectionBottom;
  const resolvedSectionIndex = hashIsCurrent ? hashSectionIndex : sectionIndex;

  const sectionTop = resolvedSectionIndex >= 0 ? getDocumentTop(headings[resolvedSectionIndex]) : proseTop;
  const sectionBottom = headings[resolvedSectionIndex + 1]
    ? getDocumentTop(headings[resolvedSectionIndex + 1])
    : proseBottom;

  return {
    ...state,
    itemCount: items.length,
    itemIndex,
    itemTag: item?.tagName || "",
    itemProgress: clampReadingProgress((anchorY - itemTop) / itemHeight),
    sectionCount: headings.length,
    sectionIndex: resolvedSectionIndex,
    sectionProgress: clampReadingProgress((anchorY - sectionTop) / Math.max(1, sectionBottom - sectionTop)),
    proseProgress: clampReadingProgress((anchorY - proseTop) / Math.max(1, proseBottom - proseTop)),
  };
};

const storeLanguageReadingPosition = (targetPath) => {
  try {
    const state = captureLanguageReadingPosition(targetPath);
    const prose = document.querySelector(".article-layout .prose");
    const items = prose ? getProseItems(prose) : [];
    const headings = items.filter((element) => element.matches("h2, h3"));
    const referenceY = getReadingReferenceY();
    const anchorY = window.scrollY + referenceY;
    const hashId = window.location.hash.replace(/^#/, "");
    const hashIndex = headings.findIndex((heading) => heading.id === hashId);
    const hashTop = hashIndex >= 0 ? getDocumentTop(headings[hashIndex]) : 0;
    const hashBottom = hashIndex >= 0 && headings[hashIndex + 1]
      ? getDocumentTop(headings[hashIndex + 1])
      : (prose ? getDocumentTop(prose) + prose.getBoundingClientRect().height : 0);

    const hashLead = Math.max(160, window.innerHeight * 0.6);

    if (hashIndex >= 0 && anchorY + hashLead >= hashTop && anchorY < hashBottom) {
      state.sectionCount = headings.length;
      state.sectionIndex = hashIndex;
      state.itemCount = -1;
      state.itemIndex = -1;
      state.itemTag = "";
    }

    window.sessionStorage.setItem(LANGUAGE_READING_POSITION_KEY, JSON.stringify(state));
  } catch {
    // Language switching still works when browser storage is unavailable.
  }
};

window.storeLanguageReadingPosition = storeLanguageReadingPosition;

const readLanguageReadingPosition = () => {
  try {
    const serialized = window.sessionStorage.getItem(LANGUAGE_READING_POSITION_KEY);
    window.sessionStorage.removeItem(LANGUAGE_READING_POSITION_KEY);
    return serialized ? JSON.parse(serialized) : null;
  } catch {
    return null;
  }
};

const restoreLanguageReadingPosition = () => {
  const state = readLanguageReadingPosition();
  const currentPath = `${window.location.pathname}${window.location.search}`;

  if (
    !state
    || state.version !== 1
    || state.targetPath !== currentPath
    || !Number.isFinite(state.createdAt)
    || Date.now() - state.createdAt > LANGUAGE_READING_POSITION_TTL
  ) {
    return;
  }

  const prose = document.querySelector(".article-layout .prose");
  const items = prose ? getProseItems(prose) : [];
  const headings = items.filter((element) => element.matches("h2, h3"));

  const resolveTargetAnchorY = () => {
    // Prefer the matching content block, then its section, then overall reading progress.
    if (
      state.itemCount === items.length
      && Number.isInteger(state.itemIndex)
      && items[state.itemIndex]
      && items[state.itemIndex].tagName === state.itemTag
    ) {
      const item = items[state.itemIndex];
      return getDocumentTop(item)
        + item.getBoundingClientRect().height * clampReadingProgress(state.itemProgress);
    }

    if (
      prose
      && state.sectionCount === headings.length
      && Number.isInteger(state.sectionIndex)
      && state.sectionIndex >= -1
      && state.sectionIndex < headings.length
    ) {
      const proseTop = getDocumentTop(prose);
      const proseBottom = proseTop + prose.getBoundingClientRect().height;
      const sectionTop = state.sectionIndex >= 0 ? getDocumentTop(headings[state.sectionIndex]) : proseTop;
      const sectionBottom = headings[state.sectionIndex + 1]
        ? getDocumentTop(headings[state.sectionIndex + 1])
        : proseBottom;
      return sectionTop
        + (sectionBottom - sectionTop) * clampReadingProgress(state.sectionProgress);
    }

    if (prose && Number.isFinite(state.proseProgress)) {
      const proseTop = getDocumentTop(prose);
      return proseTop
        + prose.getBoundingClientRect().height * clampReadingProgress(state.proseProgress);
    }

    return null;
  };

  const restore = () => {
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const referenceY = clampReadingProgress(state.referenceRatio) * window.innerHeight;
    const targetAnchorY = resolveTargetAnchorY();
    const targetTop = targetAnchorY === null
      ? maxScroll * clampReadingProgress(state.pageProgress)
      : targetAnchorY - referenceY;
    const previousScrollBehavior = document.documentElement.style.scrollBehavior;

    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, Math.min(maxScroll, Math.max(0, targetTop)));
    document.documentElement.style.scrollBehavior = previousScrollBehavior;

    if (
      state.sectionCount === headings.length
      && Number.isInteger(state.sectionIndex)
      && headings[state.sectionIndex]?.id
    ) {
      history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#${headings[state.sectionIndex].id}`,
      );
    }
  };

  let readingResumed = false;
  const markReadingResumed = () => {
    readingResumed = true;
  };

  window.addEventListener("wheel", markReadingResumed, { passive: true, once: true });
  window.addEventListener("touchstart", markReadingResumed, { passive: true, once: true });
  window.addEventListener("pointerdown", markReadingResumed, { passive: true, once: true });
  window.addEventListener("keydown", markReadingResumed, { once: true });

  window.requestAnimationFrame(() => {
    restore();
    window.requestAnimationFrame(restore);
  });

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (!readingResumed) {
        window.requestAnimationFrame(restore);
      }
    });
  }
};

const initArticleReadingProgress = () => {
  const prose = document.querySelector("main > article > .article-layout .prose");

  if (!prose || document.querySelector("[data-article-reading-progress]")) {
    return;
  }

  const progress = document.createElement("div");
  const fill = document.createElement("span");
  let frame = 0;

  progress.className = "article-reading-progress";
  progress.dataset.articleReadingProgress = "";
  progress.setAttribute("role", "progressbar");
  progress.setAttribute("aria-label", isEnglish ? "Article reading progress" : "Tiến độ đọc bài viết");
  progress.setAttribute("aria-valuemin", "0");
  progress.setAttribute("aria-valuemax", "100");
  progress.setAttribute("aria-valuenow", "0");
  fill.setAttribute("aria-hidden", "true");
  progress.append(fill);
  document.body.append(progress);

  const sync = () => {
    frame = 0;

    const proseTop = getDocumentTop(prose);
    const proseBottom = proseTop + prose.getBoundingClientRect().height;
    const referenceY = getReadingReferenceY();
    const start = proseTop - referenceY;
    const end = proseBottom - referenceY;
    const value = end > start
      ? clampReadingProgress((window.scrollY - start) / (end - start))
      : 1;
    const percent = Math.round(value * 100);

    fill.style.transform = `scaleX(${value})`;
    progress.setAttribute("aria-valuenow", String(percent));
  };

  const queueSync = () => {
    if (frame) {
      return;
    }

    frame = window.requestAnimationFrame(sync);
  };

  sync();
  window.addEventListener("scroll", queueSync, { passive: true });
  window.addEventListener("resize", queueSync);
  window.addEventListener("load", queueSync, { once: true });

  if (document.fonts?.ready) {
    document.fonts.ready.then(queueSync).catch(() => {});
  }
};

const initLanguageSwitch = () => {
  const navigation = document.querySelector(".site-nav");
  if (!navigation || navigation.querySelector(".language-switch")) {
    return;
  }

  const currentPath = window.location.pathname;
  const targetLanguage = isEnglish ? "vi" : "en";
  const alternate = document.querySelector(`link[rel="alternate"][hreflang="${targetLanguage}"]`);
  const alternateUrl = alternate ? new URL(alternate.getAttribute("href"), window.location.origin) : null;
  const baseTargetPath = alternateUrl
    ? `${alternateUrl.pathname}${alternateUrl.search}${alternateUrl.hash}`
    : (isEnglish
    ? currentPath.replace(/^\/en(?=\/|$)/, "") || "/"
    : `/en${currentPath === "/" ? "/" : currentPath}`);
  const searchInput = document.querySelector("[data-site-search]");
  const initialSearchQuery = new URLSearchParams(window.location.search).get("q")?.trim() || "";
  const link = document.createElement("a");

  const updateTargetPath = (searchQuery) => {
    const targetUrl = new URL(baseTargetPath, window.location.origin);

    targetUrl.searchParams.delete("q");
    if (searchQuery) {
      targetUrl.searchParams.set("q", searchQuery);
    }

    const targetPath = `${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`;
    link.href = targetPath;
    return targetPath;
  };

  link.className = "language-switch";
  link.hreflang = targetLanguage;
  link.lang = targetLanguage;
  link.textContent = isEnglish ? "VI" : "EN";
  link.setAttribute("aria-label", isEnglish ? "Read this page in Vietnamese" : "Đọc trang này bằng tiếng Anh");
  link.addEventListener("click", () => {
    const activeSearchQuery = searchInput ? searchInput.value.trim() : initialSearchQuery;
    storeLanguageReadingPosition(updateTargetPath(activeSearchQuery));
  });
  searchInput?.addEventListener("input", () => updateTargetPath(searchInput.value.trim()));
  updateTargetPath(initialSearchQuery);
  navigation.append(link);
};

const normalizeText = (value = "") =>
  value
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim();

const createSlug = (value = "", fallback = "section") => {
  const slug = normalizeText(value)
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return slug || fallback;
};

const initAchievementFilters = () => {
  const list = document.querySelector(".records-list");
  const searchInput = document.querySelector("[data-achievement-search]");
  const categorySelect = document.querySelector("[data-achievement-category]");
  const yearSelect = document.querySelector("[data-achievement-year]");
  const sortSelect = document.querySelector("[data-achievement-sort]");
  const countElement = document.querySelector("[data-achievement-count]");
  const emptyElement = document.querySelector("[data-achievement-empty]");
  const resetButton = document.querySelector("[data-achievement-reset]");

  if (!list || !searchInput || !categorySelect || !yearSelect || !sortSelect) {
    return;
  }

  if (countElement) {
    countElement.setAttribute("role", "status");
    countElement.setAttribute("aria-live", "polite");
    countElement.setAttribute("aria-atomic", "true");
  }

  const records = Array.from(list.querySelectorAll(".record-item")).map((item, index) => {
    const timeElement = item.querySelector("time");
    const titleElement = item.querySelector("h3");
    const issuerElement = item.querySelector("p");
    const numberElement = item.querySelector(".record-number");
    const categoryElement = item.children[item.children.length - 1];
    const date = timeElement?.getAttribute("datetime") || "";
    const category = categoryElement?.textContent?.trim() || "";
    const title = titleElement?.textContent?.trim() || "";
    const issuer = issuerElement?.textContent?.trim() || "";
    const displayDate = timeElement?.textContent?.trim() || "";
    const number = numberElement?.textContent?.trim().padStart(2, "0") || "";
    const year = date.slice(0, 4);
    const search = normalizeText([title, issuer, category, displayDate, year, number].join(" "));

    if (number && !item.id) {
      item.id = `achievement-${number}`;
    }

    return {
      category,
      date,
      index,
      item,
      search,
      time: Date.parse(date) || 0,
      year,
    };
  });

  const applyFilters = () => {
    const tokens = normalizeText(searchInput.value).split(/\s+/).filter(Boolean);
    const selectedCategory = categorySelect.value;
    const selectedYear = yearSelect.value;
    const sortMode = sortSelect.value;

    const sortedRecords = records.slice().sort((a, b) => {
      if (sortMode === "newest") {
        return b.time - a.time || a.index - b.index;
      }

      if (sortMode === "oldest") {
        return a.time - b.time || a.index - b.index;
      }

      return a.index - b.index;
    });

    let visibleCount = 0;

    sortedRecords.forEach((record) => {
      const matchesKeyword = !tokens.length || tokens.every((token) => record.search.includes(token));
      const matchesCategory = !selectedCategory || record.category === selectedCategory;
      const matchesYear = !selectedYear || record.year === selectedYear;
      const isVisible = matchesKeyword && matchesCategory && matchesYear;

      record.item.hidden = !isVisible;
      visibleCount += isVisible ? 1 : 0;
      list.append(record.item);
    });

    if (countElement) {
      countElement.textContent = isEnglish
        ? visibleCount === records.length
          ? "Viewing the full list."
          : `Viewing ${visibleCount} of ${records.length} entries.`
        : visibleCount === records.length
          ? "Đang xem toàn bộ danh sách."
          : `Đang xem ${visibleCount} trong ${records.length} thành tích.`;
    }

    if (emptyElement) {
      emptyElement.hidden = visibleCount > 0;
    }

    if (resetButton) {
      resetButton.disabled = !searchInput.value.trim() && !selectedCategory && !selectedYear && sortMode === "default";
    }
  };

  searchInput.addEventListener("input", applyFilters);
  categorySelect.addEventListener("change", applyFilters);
  yearSelect.addEventListener("change", applyFilters);
  sortSelect.addEventListener("change", applyFilters);

  resetButton?.addEventListener("click", () => {
    searchInput.value = "";
    categorySelect.value = "";
    yearSelect.value = "";
    sortSelect.value = "default";
    applyFilters();
    searchInput.focus();
  });

  applyFilters();

  const hashId = getCurrentHashId();

  if (hashId.startsWith("achievement-")) {
    requestAnimationFrame(() => {
      document.getElementById(hashId)?.scrollIntoView({ block: "start" });
    });
  }
};

const initCanvaEmbeds = () => {
  document.querySelectorAll("[data-canva-embed]").forEach((embed) => {
    const frame = embed.querySelector("[data-canva-frame]");
    if (!frame) {
      return;
    }

    frame.addEventListener("load", () => {
      embed.classList.add("is-loaded");
    }, { once: true });
  });
};

const escapeCodeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  }[character]));

const highlightCode = (value) => {
  const codeKeywords = new Set(["for", "in", "if", "else", "return", "while"]);
  const tokenPattern = /(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|\b[A-Za-z_][A-Za-z0-9_]*(?=\()|\b[A-Z][A-Z0-9_-]{2,}\b|\b\d+(?:\.\d+)?\b|\b(?:for|in|if|else|return|while)\b|[=()+,\[\]:])/g;
  let result = "";
  let lastIndex = 0;

  value.replace(tokenPattern, (token, offset) => {
    result += escapeCodeHtml(value.slice(lastIndex, offset));

    const lowerToken = token.toLowerCase();
    let tokenClass = "property";

    if (/^["'`]/.test(token)) {
      tokenClass = "string";
    } else if (/^(?:\/\/|#)/.test(token)) {
      tokenClass = "comment";
    } else if (value[offset + token.length] === "(") {
      tokenClass = "function";
    } else if (/^[A-Z][A-Z0-9_-]{2,}$/.test(token)) {
      tokenClass = "constant";
    } else if (/^\d/.test(token)) {
      tokenClass = "number";
    } else if (/^[=()+,\[\]:]$/.test(token)) {
      tokenClass = "operator";
    } else if (codeKeywords.has(lowerToken)) {
      tokenClass = "keyword";
    }

    result += `<span class="code-token ${tokenClass}">${escapeCodeHtml(token)}</span>`;
    lastIndex = offset + token.length;
    return token;
  });

  result += escapeCodeHtml(value.slice(lastIndex));
  return result;
};

const initArticleToc = () => {
  const article = document.querySelector(".article-layout");
  const rail = article?.querySelector(".article-rail");
  const prose = article?.querySelector(".prose");

  if (!article || !rail || !prose) {
    return;
  }

  const headings = Array.from(prose.querySelectorAll("h2, h3"));

  if (!headings.length || rail.querySelector(".article-toc")) {
    return;
  }

  const reservedIds = new Set(
    Array.from(document.querySelectorAll("[id]"))
      .filter((element) => !headings.includes(element))
      .map((element) => element.id),
  );
  const usedIds = new Set();

  const getUniqueId = (heading, index) => {
    const base = heading.id || createSlug(heading.textContent, `section-${index + 1}`);
    let id = base;
    let count = 2;

    while (reservedIds.has(id) || usedIds.has(id)) {
      id = `${base}-${count}`;
      count += 1;
    }

    usedIds.add(id);
    return id;
  };

  const toc = document.createElement("nav");
  const title = document.createElement("p");
  const list = document.createElement("ol");
  const links = new Map();
  const headingSections = new Map();
  const sections = [];
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const compactToc = window.matchMedia("(max-width: 700px)");
  const headingScrollGap = 34;
  const activeHeadingLead = 28;
  let activeTocId = null;
  let currentSection = null;
  let revealFrame = 0;
  let scrollFrame = 0;

  toc.className = "article-toc";
  toc.setAttribute("aria-label", isEnglish ? "Article table of contents" : "Mục lục bài viết");
  title.className = "article-toc-title";
  title.textContent = isEnglish ? "In this post" : "Trong bài này";
  list.className = "article-toc-list";

  headings.forEach((heading, index) => {
    const id = getUniqueId(heading, index);
    const item = document.createElement("li");
    const link = document.createElement("a");
    const headingText = heading.textContent.trim();
    const permalink = document.createElement("a");
    const isSectionHeading = heading.tagName === "H2";

    heading.id = id;
    heading.classList.add("is-anchor-heading");
    heading.setAttribute("aria-label", headingText);
    heading.title = isEnglish ? "Open this section link" : "Mở liên kết tới mục này";
    permalink.className = "article-heading-permalink";
    permalink.href = `#${id}`;
    permalink.textContent = "#";
    permalink.setAttribute(
      "aria-label",
      isEnglish ? `Link to ${headingText}` : `Liên kết tới ${headingText}`,
    );
    heading.append(permalink);

    item.className = `article-toc-item article-toc-item-${heading.tagName.toLowerCase()}`;
    link.href = `#${id}`;
    link.textContent = headingText;
    link.dataset.tocTarget = id;
    links.set(id, link);

    heading.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) {
        return;
      }

      pushHashIfChanged(id);
      setActiveLink(id);
    });

    item.append(link);

    if (isSectionHeading) {
      const childList = document.createElement("ol");

      item.classList.add("article-toc-section");
      currentSection = {
        childList,
        hasChildren: false,
        item,
        link,
      };
      sections.push(currentSection);
      headingSections.set(id, currentSection);
      list.append(item);
      return;
    }

    if (!currentSection) {
      headingSections.set(id, null);
      list.append(item);
      return;
    }

    if (!currentSection.hasChildren) {
      currentSection.hasChildren = true;
      currentSection.childList.className = "article-toc-children";
      currentSection.childList.hidden = true;
      currentSection.link.setAttribute("aria-expanded", "false");
      currentSection.item.append(currentSection.childList);
    }

    headingSections.set(id, currentSection);
    currentSection.childList.append(item);
  });

  toc.append(title, list);
  rail.append(toc);

  const setOpenSection = (activeSection) => {
    const showAllSections = compactToc.matches;

    sections.forEach((section) => {
      if (!section.hasChildren) {
        return;
      }

      const isOpen = showAllSections || section === activeSection;

      section.item.classList.toggle("is-open", isOpen);
      section.childList.hidden = !isOpen;

      if (showAllSections) {
        section.link.removeAttribute("aria-expanded");
      } else {
        section.link.setAttribute("aria-expanded", String(isOpen));
      }
    });
  };

  const revealActiveLink = (link) => {
    window.cancelAnimationFrame(revealFrame);
    revealFrame = window.requestAnimationFrame(() => {
      if (!link || rail.scrollHeight <= rail.clientHeight + 1) {
        return;
      }

      const railRect = rail.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      const header = document.querySelector(".site-header");
      const headerStyle = header ? window.getComputedStyle(header) : null;
      const headerIsSticky = headerStyle?.position === "sticky" || headerStyle?.position === "fixed";
      const headerBottom = headerIsSticky ? header.getBoundingClientRect().bottom : 0;
      const visibleTop = Math.max(
        railRect.top + 18,
        headerBottom + (headerIsSticky ? headingScrollGap + activeHeadingLead : 0),
      );
      const visibleBottom = Math.min(railRect.bottom, window.innerHeight) - 18;
      const delta = linkRect.top - visibleTop;

      if (visibleBottom <= visibleTop) {
        return;
      }

      if (Math.abs(delta) < 1) {
        return;
      }

      rail.scrollTo({
        top: rail.scrollTop + delta,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  };

  const setActiveLink = (id, { reveal = true } = {}) => {
    if (id === activeTocId) {
      return;
    }

    activeTocId = id;
    const activeLink = links.get(id) || null;
    const activeSection = activeLink ? headingSections.get(id) : null;

    links.forEach((link, targetId) => {
      const isActive = targetId === id;

      link.classList.toggle("is-active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    setOpenSection(activeSection);

    if (reveal) {
      revealActiveLink(activeLink);
    }
  };

  const getScrollOffset = () => {
    const header = document.querySelector(".site-header");

    if (!header) {
      return 24;
    }

    const headerStyle = window.getComputedStyle(header);

    if (headerStyle.position !== "sticky" && headerStyle.position !== "fixed") {
      return 24;
    }

    return Math.ceil(header.getBoundingClientRect().bottom + headingScrollGap);
  };

  const scrollToHeading = (target, { updateHash = true, focus = false } = {}) => {
    if (updateHash) {
      pushHashIfChanged(target.id);
    }

    setActiveLink(target.id);

    const top = target.getBoundingClientRect().top + window.scrollY - getScrollOffset();

    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });

    if (focus) {
      target.focus({ preventScroll: true });
    }
  };

  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.getElementById(link.dataset.tocTarget);

      if (!target) {
        return;
      }

      event.preventDefault();
      scrollToHeading(target, { focus: false });
    });
  });

  const scrollToCurrentHash = () => {
    const id = getCurrentHashId();
    const target = id ? document.getElementById(id) : null;

    if (!target || !headings.includes(target)) {
      return;
    }

    window.requestAnimationFrame(() => {
      scrollToHeading(target, { updateHash: false, focus: false });
    });
  };

  const syncActiveHeading = () => {
    const readingLine = getScrollOffset() + activeHeadingLead;
    let activeHeading = null;

    headings.forEach((heading) => {
      if (heading.getBoundingClientRect().top <= readingLine) {
        activeHeading = heading;
      }
    });

    if (
      !activeHeading
      && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
    ) {
      activeHeading = headings[headings.length - 1];
    }

    setActiveLink(activeHeading?.id || "");
  };

  const queueActiveHeadingSync = () => {
    if (scrollFrame) {
      return;
    }

    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      syncActiveHeading();
    });
  };

  syncActiveHeading();
  scrollToCurrentHash();

  if (document.readyState !== "complete") {
    window.addEventListener("load", scrollToCurrentHash, { once: true });
  }

  window.addEventListener("scroll", queueActiveHeadingSync, { passive: true });
  window.addEventListener("resize", queueActiveHeadingSync);
  window.addEventListener("hashchange", scrollToCurrentHash);

  const syncOpenSections = () => {
    setOpenSection(activeTocId ? headingSections.get(activeTocId) : null);
  };

  if (typeof compactToc.addEventListener === "function") {
    compactToc.addEventListener("change", syncOpenSections);
  } else if (typeof compactToc.addListener === "function") {
    compactToc.addListener(syncOpenSections);
  }
};

const initEntryPriorities = () => {
  document.querySelectorAll("[data-entry-priority-list]").forEach((list) => {
    const entries = Array.from(list.querySelectorAll(":scope > .entry"));

    const sortedEntries = entries
      .map((entry, index) => {
        const priority = Number.parseInt(entry.dataset.priority || "0", 10);
        const publishedAt = Date.parse(entry.querySelector("time")?.dateTime || "");

        return {
          entry,
          index,
          priority: Number.isFinite(priority) ? priority : 0,
          publishedAt: Number.isFinite(publishedAt) ? publishedAt : 0,
        };
      })
      .sort((a, b) =>
        b.priority - a.priority || b.publishedAt - a.publishedAt || a.index - b.index,
      );

    sortedEntries.forEach(({ entry }) => list.append(entry));
  });
};

const initArticleComments = () => {
  const articleLayout = document.querySelector("main > article > .article-layout");

  if (!articleLayout || articleLayout.closest(".knowledge-layout") || articleLayout.parentElement?.querySelector(":scope > .article-comments")) {
    return;
  }

  const section = document.createElement("section");
  const rail = document.createElement("div");
  const label = document.createElement("p");
  const body = document.createElement("div");
  const header = document.createElement("header");
  const title = document.createElement("h2");
  const description = document.createElement("p");
  const embed = document.createElement("div");
  const giscusTarget = document.createElement("div");
  const loader = document.createElement("div");
  const loaderBar = document.createElement("span");
  const loaderText = document.createElement("p");
  const script = document.createElement("script");
  let commentsLoaded = false;

  const markCommentsLoaded = () => {
    if (commentsLoaded) {
      return;
    }

    commentsLoaded = true;
    embed.classList.add("is-loaded");
    watchGiscusFrame.disconnect();
    window.removeEventListener("message", handleGiscusMessage);
    loader.setAttribute("aria-hidden", "true");
    loader.removeAttribute("role");
    loader.removeAttribute("aria-live");
  };

  const watchGiscusFrame = new MutationObserver(() => {
    const frame = embed.querySelector("iframe.giscus-frame, iframe");

    if (!frame || frame.dataset.commentsWatched) {
      return;
    }

    frame.dataset.commentsWatched = "true";
    frame.addEventListener("load", markCommentsLoaded, { once: true });
    window.setTimeout(() => {
      if (frame.isConnected) {
        markCommentsLoaded();
      }
    }, 1600);
  });

  const handleGiscusMessage = (event) => {
    if (event.origin !== "https://giscus.app" || !event.data?.giscus) {
      return;
    }

    markCommentsLoaded();
    window.removeEventListener("message", handleGiscusMessage);
  };

  const syncCommentsTheme = () => {
    const frame = embed.querySelector("iframe.giscus-frame, iframe");
    if (!frame?.contentWindow) {
      return;
    }

    frame.contentWindow.postMessage({
      giscus: {
        setConfig: {
          theme: getArticleCommentsTheme(),
        },
      },
    }, "https://giscus.app");
  };

  section.className = "article-comments";
  section.setAttribute("aria-labelledby", "article-comments-title");
  rail.className = "article-comments-rail";
  label.className = "article-comments-label";
  label.textContent = "GitHub Discussions";
  body.className = "article-comments-body";
  header.className = "article-comments-header";
  title.id = "article-comments-title";
  title.textContent = isEnglish ? "Comments" : "Bình luận";
  description.textContent = isEnglish
    ? "Add a thought, correction, or question here. The conversation is stored publicly on GitHub Discussions."
    : "Có điều muốn thêm, sửa hoặc hỏi tiếp thì để lại ở đây. Phần trao đổi được lưu công khai trên GitHub Discussions.";
  embed.className = "article-comments-embed";
  giscusTarget.className = "article-comments-giscus giscus";
  loader.className = "article-comments-loader";
  loader.setAttribute("role", "status");
  loader.setAttribute("aria-live", "polite");
  loaderText.textContent = isEnglish ? "Loading comments..." : "Đang tải bình luận...";

  script.src = "https://giscus.app/client.js";
  script.dataset.repo = ARTICLE_COMMENTS_CONFIG.repo;
  script.dataset.repoId = ARTICLE_COMMENTS_CONFIG.repoId;
  script.dataset.category = ARTICLE_COMMENTS_CONFIG.category;
  script.dataset.categoryId = ARTICLE_COMMENTS_CONFIG.categoryId;
  script.dataset.mapping = "pathname";
  script.dataset.strict = "1";
  script.dataset.reactionsEnabled = "1";
  script.dataset.emitMetadata = "0";
  script.dataset.inputPosition = "top";
  script.dataset.theme = getArticleCommentsTheme();
  script.dataset.lang = isEnglish ? "en" : "vi";
  script.dataset.loading = "lazy";
  script.crossOrigin = "anonymous";
  script.async = true;
  script.addEventListener("error", () => {
    embed.classList.add("has-error");
    watchGiscusFrame.disconnect();
    window.removeEventListener("message", handleGiscusMessage);
    loaderText.textContent = isEnglish
      ? "Comments could not be loaded. Please refresh the page."
      : "Chưa tải được bình luận. Bạn thử tải lại trang nhé.";
  }, { once: true });

  rail.append(label);
  header.append(title, description);
  loader.append(loaderBar, loaderText);
  body.append(header, embed);
  section.append(rail, body);
  articleLayout.after(section);
  watchGiscusFrame.observe(giscusTarget, { childList: true });
  window.addEventListener("message", handleGiscusMessage);
  window.addEventListener("site:theme-change", syncCommentsTheme);
  embed.append(loader);
  giscusTarget.append(script);
  embed.append(giscusTarget);
};

const writeClipboard = async (value) => {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      // Some browsers expose the API but still deny writes. Fall back below.
    }
  }

  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.top = "-999px";
  document.body.append(field);

  let copied = false;
  try {
    field.select();
    copied = document.execCommand("copy");
  } finally {
    field.remove();
  }

  if (!copied) {
    throw new Error("Clipboard write failed");
  }
};

const initCodeBlocks = () => {
  document.querySelectorAll(".prose pre").forEach((pre) => {
    if (pre.closest(".code-shell")) {
      return;
    }

    const code = pre.querySelector("code");
    const rawCode = code ? code.textContent : pre.textContent;
    const wrapper = document.createElement("div");
    const button = document.createElement("button");
    const copyLabel = isEnglish ? "Copy" : "Sao chép";
    const copiedLabel = isEnglish ? "Copied" : "Đã chép";

    wrapper.className = "code-shell";
    button.className = "code-copy";
    button.type = "button";
    button.textContent = copyLabel;
    button.setAttribute("aria-label", isEnglish ? "Copy code" : "Sao chép code");

    if (code) {
      code.innerHTML = highlightCode(rawCode);
    }

    pre.before(wrapper);
    wrapper.append(pre, button);

    button.addEventListener("click", async () => {
      try {
        await writeClipboard(rawCode);
        button.textContent = copiedLabel;
        window.setTimeout(() => {
          button.textContent = copyLabel;
        }, 1400);
      } catch {
        button.textContent = isEnglish ? "Failed" : "Lỗi";
      }
    });
  });
};

const initViewCounter = () => {
  const metaList = document.querySelector(".article-meta ul");

  if (!metaList || typeof window.fetch !== "function") {
    return;
  }

  const item = document.createElement("li");
  const label = document.createElement("span");
  const value = document.createElement("strong");
  const pagePath = window.location.pathname || "/";

  item.dataset.viewCounter = "true";
  label.textContent = isEnglish ? "Views" : "Lượt đọc";
  value.textContent = "…";
  value.setAttribute("aria-live", "polite");
  item.append(label, " ", value);
  metaList.append(item);
  metaList.classList.add("has-view-count");

  window.fetch(`/api/v1/views?path=${encodeURIComponent(pagePath)}`, {
    headers: { Accept: "application/json" },
    credentials: "same-origin",
    cache: "no-store",
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`View counter returned ${response.status}`);
      }

      return response.json();
    })
    .then((payload) => {
      if (!Number.isInteger(payload?.views) || payload.views < 0) {
        throw new Error("View counter returned an invalid value");
      }

      value.textContent = payload.views.toLocaleString(isEnglish ? "en-US" : "vi-VN");
    })
    .catch(() => {
      item.remove();
      metaList.classList.remove("has-view-count");
    });
};

const initMotion = () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    return;
  }

  const motionSelectors = [
    ".site-search",
    ".hero-copy > *",
    ".hero-aside",
    ".ticker",
    ".page-heading",
    ".split-section",
    ".manifesto",
    ".site-footer",
    ".article-header",
    ".archive-toolbar",
    ".archive .entry",
    ".project-detail",
    ".vibe-card",
    ".github-overview",
    ".github-section",
    ".about-grid",
    ".records-heading",
    ".records-tools",
    ".record-item",
    ".achievement-hero",
    ".achievement-story",
    ".timeline-section",
  ];

  const items = Array.from(document.querySelectorAll(motionSelectors.join(",")));

  if (!items.length) {
    return;
  }

  items.forEach((item, index) => {
    item.classList.add("motion-item");
    item.style.setProperty("--motion-order", String(Math.min(index % 6, 5)));
  });

  document.documentElement.classList.add("motion-ready");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, {
    rootMargin: "0px 0px -8% 0px",
    threshold: 0.08,
  });

  items.forEach((item) => observer.observe(item));
};

if (!initAgentModeView()) {
  initLanguageSwitch();
  initAchievementFilters();
  initEntryPriorities();
  initCanvaEmbeds();
  initCodeBlocks();
  initViewCounter();
  initArticleToc();
  restoreLanguageReadingPosition();
  initArticleReadingProgress();
  initArticleComments();
  initMotion();
}
