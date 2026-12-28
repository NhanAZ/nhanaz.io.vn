import Script from "next/script";
import "../styles/tailwind.css";
import "../assets/css/site.css";
import "../styles/knowledge.css";
import "../styles/content-search.css";
import "@fontsource-variable/lora/wght.css";
import "../styles/reading-room.css";
import "../styles/shelf.css";
import { SiteShell } from "../components/site-shell.jsx";

export default function App({ Component, pageProps }) {
  const page = <Component {...pageProps} />;

  return (
    <>
      {pageProps.hasSiteShell
        ? (
          <SiteShell
            home={Boolean(pageProps.shelf)}
            archive={Boolean(pageProps.entries)}
            isEnglish={pageProps.locale === "en"}
            alternatePath={pageProps.alternatePath}
          >
            {page}
          </SiteShell>
        )
        : page}
      <Script src="/assets/js/site.js?v=20261227-02" strategy="afterInteractive" />
    </>
  );
}
