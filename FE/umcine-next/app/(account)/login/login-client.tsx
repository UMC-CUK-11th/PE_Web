"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoginPage } from "../../../src/screens/auth/login-page";
import { useAuthStore } from "../../../src/stores/auth-store";

export default function LoginClient() {
  const router = useRouter();
  const token = useAuthStore((state) => state.accessToken);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (useAuthStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    return useAuthStore.persist.onFinishHydration(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated && token) router.replace("/");
  }, [hydrated, token, router]);

  if (!hydrated || token) return <main className="p-12 text-center">잠시만 기다려 주세요.</main>;
  return <LoginPage />;
}
