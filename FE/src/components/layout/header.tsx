import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getMyInfo } from "../../api/members/me";
import { useAuthStore } from "../../stores/auth-store";

export function Header() {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.accessToken);
  const clearAccessToken = useAuthStore((state) => state.clearAccessToken);
  const memberQuery = useQuery({
    queryKey: ["members", "me"],
    queryFn: getMyInfo,
    enabled: Boolean(token),
    retry: false,
  });

  const handleLogout = () => {
    clearAccessToken();
    queryClient.removeQueries({ queryKey: ["members", "me"] });
    queryClient.removeQueries({ queryKey: ["favorites"] });
    queryClient.removeQueries({ queryKey: ["members"] });
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-5 sm:px-8">
        <Link to="/" aria-label="UMCine 홈" className="flex items-center gap-2 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
          <img src="/icons/movie.svg" alt="" className="size-7" />
          <strong className="text-xl font-extrabold tracking-tight">UMCine</strong>
        </Link>
        <nav aria-label="주 메뉴" className="flex items-center gap-5 text-sm font-semibold sm:gap-7">
          <Link to="/" activeOptions={{ exact: true }} className="rounded py-2 text-slate-500 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600" activeProps={{ className: "text-blue-700" }}>영화</Link>
          <Link to="/search" className="rounded py-2 text-slate-500 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600" activeProps={{ className: "text-blue-700" }}>검색</Link>
          {token && <Link to="/mypage" className="rounded py-2 text-slate-500 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600" activeProps={{ className: "text-blue-700" }}>마이페이지</Link>}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Link to="/search" aria-label="영화 검색" className="flex size-10 items-center justify-center rounded-full hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600">
            <img src="/icons/search.svg" alt="" className="size-5" />
          </Link>
          {token ? <>
            <span className="max-w-32 truncate text-sm font-semibold text-slate-600">{memberQuery.data?.result.nickname ?? "내 계정"}</span>
            <button type="button" onClick={handleLogout} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-700">로그아웃</button>
          </> : <Link to="/login" className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-700">로그인</Link>}
        </div>
      </div>
    </header>
  );
}
