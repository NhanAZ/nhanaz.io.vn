import { SearchPage } from "../components/content-search.jsx";
import { catalogSummaries, contentCatalog } from "../lib/content-catalog.js";

export default SearchPage;

export function getStaticProps() {
  return { props: { locale: "vi", hasSiteShell: true, alternatePath: "/en/search/",
    entries: catalogSummaries(contentCatalog().filter((entry) => entry.locale === "vi")) } };
}
