import { SearchPage } from "../../views/movies/search-page";

export default async function Page({ searchParams }: {
  searchParams: Promise<{ query?: string | string[] }>;
}) {
  const params = await searchParams;
  const query = typeof params.query === "string" ? params.query : "";
  // Back/Forward navigation must also restore the current search input.
  return <SearchPage key={query} query={query} />;
}
