import { Suspense } from "react";
import { unstable_rethrow } from "next/navigation";
import { MovieListPage } from "../screens/movies/movie-list-page";
import { fetchTmdb } from "../server/tmdb";
import type { TmdbMovieListResponse } from "../api/movies/models";
async function Movies() {
  try {
    const response = await fetchTmdb("movie/popular", new URLSearchParams({ language: "ko-KR", page: "1" }));
    if (!response.ok) throw new Error("영화 조회 실패");
    const movies: TmdbMovieListResponse = await response.json();
    return <MovieListPage initialMovies={movies} />;
  } catch (error) {
    unstable_rethrow(error);
    return <MovieListPage />;
  }
}
export default function HomePage() {
  return <Suspense fallback={<main className="p-8" role="status">영화 목록을 불러오는 중이에요.</main>}><Movies /></Suspense>;
}
