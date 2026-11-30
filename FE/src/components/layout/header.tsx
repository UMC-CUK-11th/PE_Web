"use client";

// 이 파일은 모든 페이지 위에 공통으로 보이는 사이트 머리글을 담당한다.
// 메뉴를 페이지마다 복사하지 않고 하나의 컴포넌트로 재사용하기 위해 분리했다.
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useMeQuery } from "../../hooks/use-member-queries";
import { useAuthStore } from "../../stores/auth-store";

export function Header() {
  const token = useAuthStore(state => state.accessToken);
  const me = useMeQuery();
  const pathname = usePathname();
  return (
    <header className="flex items-center gap-6 border-b border-[#2e303d] bg-[#1a1c24] px-8 py-4">
      <Link href="/" className="text-2xl font-bold text-[#e50914]">
        UMCine
      </Link>
      <nav className="flex flex-wrap gap-4 text-sm text-white" aria-label="주요 메뉴">
        <Link
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
          className={pathname === "/" ? "font-bold text-[#e50914]" : undefined}
        >
          영화 목록
        </Link>
        <Link
          href="/search"
          aria-current={pathname === "/search" ? "page" : undefined}
          className={pathname === "/search" ? "font-bold text-[#e50914]" : undefined}
        >
          영화 검색
        </Link>
        <Link href="/members" aria-current={pathname === "/members" ? "page" : undefined} className={pathname === "/members" ? "font-bold text-[#e50914]" : undefined}>
          회원 · 평점
        </Link>
        {!token ? <><Link href="/signup">회원가입</Link><Link href="/login">로그인</Link></>
          : <>
            <Link href="/my">{me.isLoading ? "회원 정보 확인 중" : `${me.data?.nickname ?? "회원"} · 마이페이지`}</Link>
            <button type="button" onClick={() => useAuthStore.getState().setAccessToken(null)}>로그아웃</button>
          </>}
      </nav>
    </header>
  );
}
