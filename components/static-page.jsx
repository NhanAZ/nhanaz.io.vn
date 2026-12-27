import Head from "next/head";
import parse from "html-react-parser";
import { MarkdownPage } from "./markdown-page.jsx";

export function StaticPage({ contentHtml, headHtml, markdownPage, locale }) {
  if (markdownPage) return <MarkdownPage page={markdownPage} locale={locale} />;
  return (
    <>
      <Head>{parse(headHtml)}</Head>
      <div dangerouslySetInnerHTML={{ __html: contentHtml }} />
    </>
  );
}
