import { notFound } from "next/navigation";
import { MovieDetailPage } from "../../../screens/movies/movie-detail-page";
import { fetchTmdb } from "../../../server/tmdb";
import type { TmdbMovieDetail } from "../../../api/movies/models";
export default async function MoviePage({ params }: { params: Promise<{ movieId: string }> }) {
  const { movieId } = await params;
  if (!/^[1-9]\d*$/.test(movieId)) notFound();
  const response = await fetchTmdb("movie/" + movieId, new URLSearchParams({ language: "ko-KR" }));
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error("영화 상세 정보를 불러오지 못했어요.");
  const movie: TmdbMovieDetail = await response.json();
  return <MovieDetailPage movie={movie} />;
}
