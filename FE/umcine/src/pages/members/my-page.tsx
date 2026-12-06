import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AuthCard } from "../../components/auth/auth-ui";
import { BookmarkButton } from "../../components/bookmark-button";
import { useMeQuery } from "../../hooks/use-me-query";
import { useFavoritesQuery } from "../../hooks/use-favorites";
import { getMovieDetail } from "../../api/movies/get-movie-detail";

function FavoriteMovie({ movieId }: { movieId: number }) {
  const movie = useQuery({ queryKey: ["movies", "detail", movieId], queryFn: () => getMovieDetail(movieId) });
  return <li className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-3">
    <Link to="/movies/$movieId" params={{ movieId: String(movieId) }} className="text-sm font-medium text-[#536be8]">{movie.data?.title || `영화 #${movieId}`}</Link>
    <BookmarkButton movieId={movieId} />
  </li>;
}

export function MyPage() {
  const me = useMeQuery();
  const favorites = useFavoritesQuery();
  if (me.isLoading) return <AuthCard title="내 정보" description="내 프로필을 확인하고 있어요."><p role="status">내 정보를 불러오는 중이에요.</p></AuthCard>;
  if (!me.data) return <AuthCard title="내 정보" description="서버 연결을 확인해 주세요."><p role="alert">내 정보를 불러오지 못했어요.</p><button onClick={() => void me.refetch()}>다시 시도</button></AuthCard>;
  const { email, nickname, createdAt } = me.data;
  return <AuthCard title="내 정보" description="내 프로필과 보관한 영화를 확인하세요.">
    <div className="mb-7 flex items-center gap-4 rounded-xl bg-indigo-50 p-4">
      <img src="/icons/person.svg" alt="" className="h-10 w-10" />
      <p className="font-semibold text-gray-800">{nickname} 님의 영화 기록</p>
    </div>
    <dl className="space-y-5 text-sm">
      <div><dt className="mb-1 text-gray-500">이메일</dt><dd className="break-all font-medium">{email}</dd></div>
      <div><dt className="mb-1 text-gray-500">닉네임</dt><dd className="font-medium">{nickname}</dd></div>
      <div><dt className="mb-1 text-gray-500">가입일</dt><dd className="font-medium">{createdAt.replace("T", " ")}</dd></div>
    </dl>
    <Link to="/mypage/edit" className="mt-8 block rounded-lg bg-[#536be8] py-3 text-center text-sm font-semibold text-white">내 정보 수정</Link>
    <section className="mt-8 border-t border-gray-200 pt-6">
      <h2 className="mb-4 font-semibold">내 즐겨찾기</h2>
      {favorites.isLoading && <p role="status">즐겨찾기를 불러오는 중이에요.</p>}
      {favorites.isError && <p role="alert">즐겨찾기를 불러오지 못했어요. <button onClick={() => void favorites.refetch()}>다시 시도</button></p>}
      {favorites.data?.length === 0 && <p className="text-sm text-gray-500">아직 보관한 영화가 없어요.</p>}
      <ul className="space-y-3">{favorites.data?.map((favorite) => <FavoriteMovie key={favorite.favoriteId} movieId={favorite.movieId} />)}</ul>
    </section>
  </AuthCard>;
}
