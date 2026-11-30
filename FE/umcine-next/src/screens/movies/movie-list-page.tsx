import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import MovieGrid from "../../components/movies/movie-grid";
import Pagination from "../../components/movies/pagination";
import { RequestState } from "../../components/movies/request-state";
import { getMovies } from "../../api/movies/get-movies";
import { toMovieCard } from "../../utils/movies/movie-adapter";
import { getRequestErrorMessage } from "../../utils/movies/get-movie-detail-error-message";
import { parsePage } from "../../utils/movies/page";

export function MovieListPage() {
  const searchParams = useSearchParams();
  const page = parsePage(searchParams.get("page"));
  const router = useRouter();
  const moviesQuery = useQuery({
    queryKey: ["movies", "list", { page }],
    queryFn: () => getMovies({ page }),
  });
  const { data, error } = moviesQuery;
  const [cardSize, setCardSize] = useState<"default" | "large">("default");
  const [cardSizeHydrated, setCardSizeHydrated] = useState(false);
  useEffect(() => {
    try {
      setCardSize(localStorage.getItem("umcine-card-size") === "large" ? "large" : "default");
    } catch { /* 저장 불가 시 기본 크기로 표시 */ }
    setCardSizeHydrated(true);
  }, []);
  useEffect(() => {
    if (!cardSizeHydrated) return;
    try { localStorage.setItem("umcine-card-size", cardSize); } catch { /* 저장 불가 시 화면 설정은 유지 */ }
  }, [cardSize, cardSizeHydrated]);
  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-8 flex items-end justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">영화 목록</h1>
        {data && <p className="text-sm text-slate-500">영화 {data.total_results}편</p>}
      </div>
      <label className="mb-5 flex items-center justify-end gap-3 text-sm text-slate-600">
        카드 크기
        <select value={cardSize} onChange={(event) => setCardSize(event.target.value === "large" ? "large" : "default")} className="rounded-lg border border-slate-300 bg-white px-3 py-2">
          <option value="default">기본</option><option value="large">크게</option>
        </select>
      </label>
      {moviesQuery.isPending ? <RequestState loading /> : moviesQuery.isError ? <RequestState error={getRequestErrorMessage(error)} onRetry={() => moviesQuery.refetch()} />
        : data?.results.length ? <MovieGrid movies={data.results.map(toMovieCard)} cardSize={cardSize} /> : <RequestState />}
      {data && <Pagination page={page} totalPages={data.total_pages} onPageChange={(next) => router.push(next === 1 ? "/" : `/?page=${next}`)} />}
    </main>
  );
}
