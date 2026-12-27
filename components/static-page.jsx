import Head from "next/head";
import parse from "html-react-parser";
import { MarkdownPage } from "./markdown-page.jsx";
import { BlogIndex } from "./content-search.jsx";

export function StaticPage({ contentHtml, headHtml, markdownPage, locale, catalogView }) {
  if (markdownPage) return <MarkdownPage page={markdownPage} locale={locale} catalog={catalogView?.entries} />;
  if (catalogView?.kind === "blog") return <>
    <Head>{parse(headHtml)}</Head>
    <BlogIndex entries={catalogView.entries} locale={locale} />
  </>;
  return (
    <>
      <Head>{parse(headHtml)}</Head>
      <div dangerouslySetInnerHTML={{ __html: contentHtml }} />
    </>
  );
}
