import { SearchPage } from "../../components/content-search.jsx";
import { catalogSummaries, contentCatalog } from "../../lib/content-catalog.js";

export default SearchPage;

export function getStaticProps() {
  return { props: { locale: "en", hasSiteShell: true, alternatePath: "/search/",
    entries: catalogSummaries(contentCatalog().filter((entry) => entry.locale === "en")) } };
}
