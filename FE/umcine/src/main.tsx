import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import "./index.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { queryClient } from "./config/query-client";
import { useAuthStore } from "./stores/auth-store";


// 자동 생성된 routeTree를 이용해 실제 router를 만든다.
const router = createRouter({ routeTree });

// 회원의 서버 상태는 Query에만 둔다. 세션 변경 시 요청 취소와 캐시 제거를 함께 한다.
useAuthStore.subscribe((state, previous) => {
  if (state.accessToken === previous.accessToken) return;
  const filters = { predicate: (query: { queryKey: readonly unknown[] }) =>
    query.queryKey[0] === "members" || query.queryKey[0] === "favorites" };
  void queryClient.cancelQueries(filters);
  queryClient.removeQueries(filters);
  void router.invalidate();
});

// Link, params, search에서 현재 router의 route 타입을 사용할 수 있게 한다.
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* React 앱에 TanStack Router를 연결한다. */}
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  </StrictMode>,
);
