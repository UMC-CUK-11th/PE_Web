"use client";
import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../stores/auth-store";
export function AuthGuard({ children, guestOnly = false }: { children: ReactNode; guestOnly?: boolean }) {
  const token = useAuthStore(s => s.accessToken);
  const hydrated = useAuthStore(s => s.hydrated);
  const router = useRouter();
  const redirect = hydrated && (guestOnly ? Boolean(token) : !token);
  useEffect(() => { if (redirect) router.replace(guestOnly ? "/" : "/login"); }, [redirect, guestOnly, router]);
  if (!hydrated || redirect) return <main className="p-8" role="status">로그인 상태를 확인하고 있어요.</main>;
  return children;
}
