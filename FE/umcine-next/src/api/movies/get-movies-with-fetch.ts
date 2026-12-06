import type { TmdbMovieListResponse } from "./models";
export async function getMoviesWithFetch({ page = 1 }: { page?: number } = {}) {
  const response = await fetch("/api/tmdb/movie/popular?language=ko-KR&page=" + page);
  if (!response.ok) throw new Error("영화 목록을 불러오지 못했어요.");
  return response.json() as Promise<TmdbMovieListResponse>;
}
