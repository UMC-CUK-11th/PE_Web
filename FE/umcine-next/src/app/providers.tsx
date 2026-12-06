"use client";
import { useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useAuthStore } from "../stores/auth-store";
export default function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 60000, gcTime: 300000 } } }));
  useEffect(() => {
    const unsubscribe = useAuthStore.subscribe((state, previous) => {
      if (state.accessToken === previous.accessToken) return;
      const filters = { predicate: (query: { queryKey: readonly unknown[] }) => ["members", "favorites"].includes(String(query.queryKey[0])) };
      void client.cancelQueries(filters);
      client.removeQueries(filters);
    });
    void Promise.resolve(useAuthStore.persist.rehydrate()).finally(() => useAuthStore.getState().setHydrated());
    return unsubscribe;
  }, [client]);
  return <QueryClientProvider client={client}>{children}{process.env.NODE_ENV === "development" && <ReactQueryDevtools initialIsOpen={false} />}</QueryClientProvider>;
}
