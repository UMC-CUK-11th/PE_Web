"use client";

import Link from "next/link";
import { useMeQuery } from "../../hooks/use-me-query";
import { useAuthStore } from "../../stores/auth-store";

export function Header() {
  const token = useAuthStore((state) => state.accessToken);
  const meQuery = useMeQuery();
  return (
    <header className="w-full border-b-[3px] border-[#6094eb] bg-white">
      <div className="mx-auto flex min-h-16 w-full max-w-[1180px] flex-wrap items-center gap-y-3 px-4 py-3 sm:h-16 sm:flex-nowrap sm:px-6 sm:py-0">
        <div className="flex items-center gap-[7px]">
          <img className="h-[26px] w-[26px]" src="/icons/movie.svg" alt="" />
          <strong className="text-[17px] font-bold">UMCine</strong>
        </div>

        <nav className="order-last flex w-full items-center justify-center gap-5 text-[13px] sm:order-none sm:ml-[42px] sm:w-auto sm:gap-7">
          <Link className="text-[#444] no-underline" href="/">
            영화
          </Link>
          <Link className="text-[#444] no-underline" href="/search">
            검색
          </Link>
          <Link className="text-[#444] no-underline" href="/members">
            회원
          </Link>
          <Link className="text-[#444] no-underline" href="/mypage">
            내 정보
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#dddddd] bg-white"
            href="/search"
            aria-label="검색"
          >
            <img className="h-[17px] w-[17px]" src="/icons/search.svg" alt="" />
          </Link>

          {!token ? <Link href="/login" className="flex h-9 items-center rounded-[5px] bg-[#536be8] px-[14px] text-[13px] text-white">로그인</Link>
            : meQuery.isLoading ? <span role="status" aria-label="내 정보 로딩 중" className="h-9 w-24 animate-pulse rounded bg-gray-200" />
            : <>
              <Link href="/mypage" className="text-sm text-[#536be8]">{meQuery.data ? `${meQuery.data.nickname} 님` : "마이페이지"}</Link>
              <button type="button" onClick={() => useAuthStore.getState().setAccessToken(null)} className="rounded border border-gray-200 px-2 py-1 text-xs">로그아웃</button>
            </>}
        </div>
      </div>
    </header>
  );
}
