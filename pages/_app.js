import Script from "next/script";
import "../styles/tailwind.css";
import "../assets/css/site.css";
import { SiteShell } from "../components/site-shell.jsx";

export default function App({ Component, pageProps }) {
  const page = <Component {...pageProps} />;

  return (
    <>
      {pageProps.hasSiteShell
        ? (
          <SiteShell
            isEnglish={pageProps.locale === "en"}
            alternatePath={pageProps.alternatePath}
          >
            {page}
          </SiteShell>
        )
        : page}
      <Script src="/assets/js/site.js?v=20261113-03" strategy="afterInteractive" />
    </>
  );
}
