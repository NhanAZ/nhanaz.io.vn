import Head from "next/head";
import parse from "html-react-parser";
import { MarkdownPage } from "./markdown-page.jsx";

export function StaticPage({ contentHtml, headHtml, markdownPage, locale, catalogView }) {
  if (markdownPage) return <MarkdownPage page={markdownPage} locale={locale} catalog={catalogView?.entries} />;
  return (
    <>
      <Head>{parse(headHtml)}</Head>
      <div dangerouslySetInnerHTML={{ __html: contentHtml }} />
    </>
  );
}
