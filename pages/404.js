import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import parse from "html-react-parser";
import Head from "next/head";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export default function NotFoundPage({ contentHtml, headHtml }) {
  return (
    <>
      <Head>{parse(headHtml)}</Head>
      <div dangerouslySetInnerHTML={{ __html: contentHtml }} />
    </>
  );
}

export async function getStaticProps() {
  const source = fs.readFileSync(path.join(root, "404.html"), "utf8");
  const headHtml = (source.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || "")
    .replace(/<link\b(?=[^>]*href=["']\/assets\/css\/site\.css[^"']*["'])[^>]*>/gi, "")
    .replace(/<script\b(?=[^>]*src=["']\/assets\/js\/theme\.js[^"']*["'])[^>]*>[\s\S]*?<\/script>/gi, "");
  const contentHtml = source.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] || "";
  return { props: { contentHtml, headHtml } };
}
