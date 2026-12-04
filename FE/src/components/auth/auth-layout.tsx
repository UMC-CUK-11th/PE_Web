"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuthStore } from "../../stores/auth-store";

export function AuthLayout({ children }: { children: ReactNode }) {
  const token = useAuthStore(state => state.accessToken);
  const hydrated = useAuthStore(state => state.hydrated);
  const router = useRouter();

  useEffect(() => {
    if (hydrated && !token) router.replace("/login");
  }, [hydrated, token, router]);

  if (!hydrated || !token) return <p role="status" className="p-10">로그인 상태를 확인 중이에요.</p>;

  return <>
    <nav className="mx-auto flex max-w-[1200px] gap-6 px-5 pt-6" aria-label="회원 메뉴">
      <Link href="/my">마이페이지</Link>
      <Link href="/me">내 정보</Link>
      <Link href="/edit-profile">내 정보 수정</Link>
    </nav>
    {children}
  </>;
}
