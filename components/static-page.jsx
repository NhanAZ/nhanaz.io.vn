import Head from "next/head";
import parse from "html-react-parser";

export function StaticPage({ contentHtml, headHtml }) {
  return (
    <>
      <Head>{parse(headHtml)}</Head>
      <div dangerouslySetInnerHTML={{ __html: contentHtml }} />
    </>
  );
}
