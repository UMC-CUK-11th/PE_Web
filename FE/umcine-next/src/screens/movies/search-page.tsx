import { useState, type SubmitEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { searchMovies } from "../../api/movies/search-movies";
import { toMovieCard } from "../../utils/movies/movie-adapter";
import { getRequestErrorMessage } from "../../utils/movies/get-movie-detail-error-message";
import BookmarkButton from "../../components/movies/bookmark-button";
import Pagination from "../../components/movies/pagination";
import { MovieImage } from "../../components/movies/movie-image";
import { RequestState } from "../../components/movies/request-state";
import { parsePage } from "../../utils/movies/page";

function SearchForm({ query, onSearch }: { query: string; onSearch: (query: string) => void }) {
  const [text, setText] = useState(query);
  function submit(event: SubmitEvent<HTMLFormElement>) { event.preventDefault(); onSearch(text.trim()); }
  return <form onSubmit={submit} role="search" className="mt-8 mb-10 flex gap-3">
    <input aria-label="검색어" placeholder="예: 스파이더맨, 인셉션" value={text} onChange={(event) => setText(event.target.value)} className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3" />
    <button type="submit" className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white">검색</button>
  </form>;
}
export function SearchPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get("query") ?? "";
  const page = parsePage(searchParams.get("page"));
  const router = useRouter();
  const normalizedQuery = query.trim();
  const searchQuery = useQuery({
    queryKey: ["movies", "search", { query: normalizedQuery, page }],
    queryFn: () => searchMovies({ query: normalizedQuery, page }),
    enabled: normalizedQuery.length > 0,
  });
  const { data, error } = searchQuery;
  return <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
    <h1 className="text-3xl font-bold">영화 검색</h1>
    <p className="mt-3 text-slate-600">영화 제목이나 원제로 검색해 보세요.</p>
    <SearchForm key={query} query={query} onSearch={(next) => router.push(next ? `/search?query=${encodeURIComponent(next)}` : "/search")} />
    {!normalizedQuery ? <p role="status" className="py-16 text-center text-slate-500">검색어를 입력해 주세요.</p>
      : searchQuery.isLoading ? <RequestState loading /> : searchQuery.isError ? <RequestState error={getRequestErrorMessage(error)} onRetry={() => searchQuery.refetch()} />
      : <>
        <h2 className="text-xl font-bold break-words">‘{query}’ 검색 결과</h2>
        <p role="status" className="mt-2 mb-6 text-sm text-slate-500">영화 {data?.total_results ?? 0}편</p>
        {!data?.results.length ? <RequestState /> : <ul className="space-y-5">
          {data.results.map(toMovieCard).map((movie) => <li key={movie.id} className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:gap-7">
            <div className="relative w-36 shrink-0 self-start">
              <MovieImage src={movie.posterPath} alt={`${movie.title} 포스터`} className="aspect-[2/3] w-full rounded-lg object-cover" />
              <BookmarkButton movieId={movie.id} movieTitle={movie.title} />
            </div>
            <div className="min-w-0 py-1">
              <h3 className="text-xl font-bold">{movie.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{movie.originalTitle}</p>
              <p className="mt-3 text-sm text-slate-500">{movie.releaseDate}</p>
              <p className="mt-3 leading-7 text-slate-600">{movie.overview || "줄거리 정보가 없어요."}</p>
              <Link href={`/movies/${movie.id}`} className="mt-4 inline-block rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">상세 보기</Link>
            </div>
          </li>)}
        </ul>}
        {data && <Pagination page={page} totalPages={data.total_pages} onPageChange={(next) => router.push(`/search?query=${encodeURIComponent(query)}&page=${next}`)} />}
      </>}
  </main>;
}
