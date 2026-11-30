import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { MovieImage } from "../../components/movies/movie-image";
import { RequestState } from "../../components/movies/request-state";
import { getMovieDetail } from "../../api/movies/get-movie-detail";
import { getMovieDetailErrorMessage } from "../../utils/movies/get-movie-detail-error-message";
import { getTmdbPosterUrl, getTmdbBackdropUrl } from "../../utils/movies/tmdb-image";
import { formatRuntime } from "../../utils/movies/movie-adapter";
import { addFavorite, getFavorite, removeFavorite } from "../../api/favorites";
import { createRating, deleteRating, getMemberRatings, updateRating } from "../../api/ratings";
import { getMemberIdFromAccessToken, useAuthStore } from "../../stores/auth-store";

export function MovieDetailPage() {
  const queryClient = useQueryClient();
  const params = useParams();
  const movieId = params.movieId;
  const id = Number(movieId);
  const valid = Number.isSafeInteger(id) && id > 0;
  const movieDetailQuery = useQuery({
    queryKey: ["movies", "detail", id],
    queryFn: () => getMovieDetail(id),
    enabled: valid,
    staleTime: 30 * 1000,
  });
  const token = useAuthStore((state) => state.accessToken);
  const [authHydrated, setAuthHydrated] = useState(false);
  useEffect(() => {
    if (useAuthStore.persist.hasHydrated()) {
      setAuthHydrated(true);
      return;
    }
    return useAuthStore.persist.onFinishHydration(() => setAuthHydrated(true));
  }, []);
  const activeToken = authHydrated ? token : null;
  const memberId = getMemberIdFromAccessToken(activeToken);
  const favoriteKey = ["favorites", id] as const;
  const ratingsKey = ["members", memberId, "ratings"] as const;
  const favoriteQuery = useQuery({ queryKey: favoriteKey, queryFn: () => getFavorite(id), enabled: valid && Boolean(activeToken), retry: false });
  const ratingsQuery = useQuery({ queryKey: ratingsKey, queryFn: () => getMemberRatings(memberId!), enabled: valid && Boolean(activeToken) && Boolean(memberId), retry: false });
  const myRating = ratingsQuery.data?.find((rating) => rating.movieId === id);
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState("");
  useEffect(() => {
    if (myRating) {
      setScore(myRating.score);
      setComment(myRating.comment ?? "");
    }
  }, [myRating]);
  const favoriteMutation = useMutation({
    mutationFn: (nextFavorite: boolean) => nextFavorite ? addFavorite(id) : removeFavorite(id),
    onSuccess: async (_, nextFavorite) => {
      queryClient.setQueryData(favoriteKey, nextFavorite);
      await queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });
  const ratingMutation = useMutation({
    mutationFn: () => myRating
      ? updateRating(myRating.ratingId, { score, comment })
      : createRating({ movieId: id, score, comment }),
    onSuccess: ({ result: savedRating }) => {
      queryClient.setQueryData(ratingsKey, (previous: typeof ratingsQuery.data = []) => {
        const next = previous.filter((rating) => rating.movieId !== id);
        return [savedRating, ...next];
      });
    },
  });
  const deleteRatingMutation = useMutation({
    mutationFn: () => deleteRating(myRating!.ratingId),
    onSuccess: () => {
      queryClient.setQueryData(ratingsKey, (previous: typeof ratingsQuery.data = []) => previous.filter((rating) => rating.movieId !== id));
      setScore(5);
      setComment("");
    },
  });
  const handleRatingSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    ratingMutation.mutate();
  };
  const { data: movie, error } = movieDetailQuery;
  if (!valid || movieDetailQuery.isPending || movieDetailQuery.isError || !movie) {
    return <main className="mx-auto max-w-7xl px-6 py-12">
      {!valid ? <RequestState error="올바르지 않은 영화 번호예요." />
        : movieDetailQuery.isPending ? <RequestState loading />
        : movieDetailQuery.isError ? <RequestState error={getMovieDetailErrorMessage(error)} onRetry={() => movieDetailQuery.refetch()} />
        : <RequestState />}
      <Link href="/" className="text-blue-700">영화 목록</Link>
    </main>;
  }
  return <main className="pb-16">
    <div className="relative h-52 overflow-hidden bg-slate-900 sm:h-80">
      <MovieImage src={getTmdbBackdropUrl(movie.backdrop_path)} alt={`${movie.title} 배경`} className="size-full object-cover opacity-70" />
    </div>
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <Link href="/" className="my-7 inline-flex text-sm font-semibold text-blue-700">← 영화 목록</Link>
      <div className="flex flex-col gap-8 sm:flex-row sm:gap-10">
        <div className="relative w-48 shrink-0 self-start sm:w-60">
          <MovieImage src={getTmdbPosterUrl(movie.poster_path)} alt={`${movie.title} 포스터`} className="aspect-[2/3] w-full rounded-xl object-cover shadow-md" />
          {activeToken && <button type="button" aria-pressed={favoriteQuery.data ?? false} disabled={favoriteMutation.isPending || favoriteQuery.isPending}
            onClick={() => favoriteMutation.mutate(!favoriteQuery.data)}
            className="absolute right-2 top-2 flex size-11 items-center justify-center rounded-full bg-black/70 text-2xl text-white hover:bg-blue-700 disabled:opacity-60"
            aria-label={favoriteQuery.data ? "즐겨찾기 해제" : "즐겨찾기 추가"}>{favoriteQuery.data ? "★" : "☆"}</button>}
        </div>
        <div className="min-w-0 py-2">
          <h1 className="text-3xl leading-tight font-bold break-keep sm:text-4xl">{movie.title}</h1>
          <p className="mt-3 text-lg text-slate-500">{movie.original_title}</p>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
            <p>{movie.release_date || "개봉일 정보 없음"}</p>
            <p>{movie.genres.map((genre) => genre.name).join(", ") || "장르 정보 없음"}</p>
            <p>{formatRuntime(movie.runtime)}</p>
          </div>
          <h2 className="mt-8 text-xl font-semibold">{movie.tagline}</h2>
          <p className="mt-4 max-w-2xl leading-8 text-slate-600">{movie.overview || "줄거리 정보가 없어요."}</p>
        </div>
      </div>
      <section className="mt-12 max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-bold">내 평점</h2>
        {!activeToken ? <p className="mt-4 text-sm text-slate-600"><Link href="/login" className="font-bold text-blue-700">로그인</Link>하면 즐겨찾기와 평점을 등록할 수 있어요.</p>
          : <>
            {favoriteQuery.isError && <p role="alert" className="mt-3 text-sm text-rose-700">즐겨찾기 상태를 불러오지 못했어요.</p>}
            {favoriteMutation.isError && <p role="alert" className="mt-3 text-sm text-rose-700">즐겨찾기를 변경하지 못했어요.</p>}
            <button type="button" onClick={() => favoriteMutation.mutate(!favoriteQuery.data)} disabled={favoriteMutation.isPending}
              className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:border-blue-400 disabled:opacity-50">{favoriteQuery.data ? "★ 즐겨찾기 해제" : "☆ 즐겨찾기 추가"}</button>
            {ratingsQuery.isError && <p role="alert" className="mt-4 text-sm text-rose-700">내 평점을 불러오지 못했어요.</p>}
            <form onSubmit={handleRatingSubmit} className="mt-6 space-y-4">
              <label className="block text-sm font-semibold">별점
                <select value={score} onChange={(event) => setScore(Number(event.target.value))} className="mt-2 block rounded-lg border border-slate-300 bg-white px-3 py-2">
                  {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}점</option>)}
                </select>
              </label>
              <label className="block text-sm font-semibold">한줄평
                <textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={500} rows={3} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" placeholder="영화 감상을 남겨 주세요." />
              </label>
              {ratingMutation.isError && <p role="alert" className="text-sm text-rose-700">평점을 저장하지 못했어요.</p>}
              {deleteRatingMutation.isError && <p role="alert" className="text-sm text-rose-700">평점을 삭제하지 못했어요.</p>}
              <div className="flex gap-2">
                <button type="submit" disabled={ratingMutation.isPending || !memberId} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{ratingMutation.isPending ? "저장 중" : myRating ? "평점 수정" : "평점 등록"}</button>
                {myRating && <button type="button" onClick={() => deleteRatingMutation.mutate()} disabled={deleteRatingMutation.isPending} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50">평점 삭제</button>}
              </div>
            </form>
          </>}
      </section>
    </div>
  </main>;
}
