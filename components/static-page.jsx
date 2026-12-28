import Head from "next/head";
import dynamic from "next/dynamic";
import parse from "html-react-parser";
import { MarkdownPage } from "./markdown-page.jsx";
import { AchievementFilters } from "./achievement-filters.jsx";

const Shelf = dynamic(() => import("./shelf.jsx"));

export function StaticPage({ contentHtml, headHtml, markdownPage, locale, catalogView, shelf }) {
  if (markdownPage) return <MarkdownPage page={markdownPage} locale={locale} catalog={catalogView?.entries} />;
  return (
    <>
      <Head>{parse(headHtml)}</Head>
      {shelf ? <Shelf entries={shelf} notes={contentHtml} locale={locale} /> :
        <div dangerouslySetInnerHTML={{ __html: contentHtml }} />}
      {!shelf && contentHtml.includes("records-filters") && <AchievementFilters />}
    </>
  );
}
