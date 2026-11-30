import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getMyInfo } from "../../api/members/me";
import { getFavorites } from "../../api/favorites";

export function MyPage() {
  const memberQuery = useQuery({ queryKey: ["members", "me"], queryFn: getMyInfo, retry: false });
  const favoritesQuery = useQuery({ queryKey: ["favorites"], queryFn: getFavorites, retry: false });

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
            <div><p className="text-sm font-bold text-blue-700">계정</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">마이페이지</h1><p className="mt-2 text-sm text-slate-500">내 정보와 즐겨찾기한 영화를 확인해요.</p></div>
            <Link to="/mypage/edit" className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:border-blue-400 hover:text-blue-700">내 정보 수정</Link>
          </div>
          {memberQuery.isPending ? <p className="py-6 text-slate-500">내 정보를 불러오는 중이에요.</p>
            : memberQuery.isError ? <p role="alert" className="py-6 text-rose-700">내 정보를 불러오지 못했어요. 다시 로그인해 주세요.</p>
            : <dl className="grid gap-4 py-6 sm:grid-cols-2"><div><dt className="text-sm text-slate-500">이메일</dt><dd className="mt-1 font-semibold">{memberQuery.data.result.email}</dd></div><div><dt className="text-sm text-slate-500">닉네임</dt><dd className="mt-1 font-semibold">{memberQuery.data.result.nickname}</dd></div></dl>}
        </section>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <h2 className="text-xl font-bold">즐겨찾기</h2>
          {favoritesQuery.isPending ? <p className="py-5 text-slate-500">즐겨찾기를 불러오는 중이에요.</p>
            : favoritesQuery.isError ? <p role="alert" className="py-5 text-rose-700">즐겨찾기를 불러오지 못했어요.</p>
            : favoritesQuery.data.length === 0 ? <p className="py-5 text-slate-500">즐겨찾기한 영화가 없어요.</p>
            : <ul className="mt-4 divide-y divide-slate-100">{favoritesQuery.data.map((favorite) => <li key={favorite.movieId} className="py-3"><Link to="/movies/$movieId" params={{ movieId: String(favorite.movieId) }} className="font-semibold text-blue-700 hover:underline">{favorite.title ?? favorite.movieTitle ?? `영화 ${favorite.movieId}`}</Link></li>)}</ul>}
        </section>
      </div>
    </main>
  );
}
