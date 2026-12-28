export const themeInit = `(() => {
  const root = document.documentElement;
  let theme = null;
  try { theme = localStorage.getItem("nhanaz-color-theme"); } catch {}
  if (theme !== "light" && theme !== "dark") theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#11110f" : "#ffffff");
})();`;
