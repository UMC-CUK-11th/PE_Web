"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../stores/auth-store";
import { useBookmarkStore } from "../stores/bookmark-store";
import { useMemberPreviewStore } from "../stores/member-preview-store";

const PersistenceContext = createContext(false);

export function Providers({ children }: { children: ReactNode }) {
  // Do not share the server cache across requests or users.
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 60 * 1000 } },
  }));
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let ignore = false;
    Promise.all([
      useAuthStore.persist.rehydrate(),
      useBookmarkStore.persist.rehydrate(),
      useMemberPreviewStore.persist.rehydrate(),
    ]).then(() => { if (!ignore) setIsHydrated(true); });
    return () => { ignore = true; };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <PersistenceContext.Provider value={isHydrated}>{children}</PersistenceContext.Provider>
      {process.env.NODE_ENV === "development" && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

// Mount profile forms only after their initial values are restored from browser storage.
export function PersistenceBoundary({ children }: { children: ReactNode }) {
  const isHydrated = useContext(PersistenceContext);
  const accessToken = useAuthStore((state) => state.accessToken);
  const router = useRouter();
  useEffect(() => {
    if (isHydrated && !accessToken) router.replace("/login");
  }, [isHydrated, accessToken, router]);
  return isHydrated && accessToken ? children : <main className="member-page"><p role="status">내 정보를 불러오는 중이에요.</p></main>;
}
