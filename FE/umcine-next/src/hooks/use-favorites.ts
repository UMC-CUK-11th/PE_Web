"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addFavorite, deleteFavorite, getFavorites, getFavoriteStatus } from "../api/favorites";
import { useAuthStore } from "../stores/auth-store";

export function useFavoritesQuery() {
  const token = useAuthStore((state) => state.accessToken);
  return useQuery({ queryKey: ["favorites", "list"], queryFn: ({ signal }) => getFavorites(signal), enabled: Boolean(token), retry: false });
}

export function useFavorite(movieId: number) {
  const token = useAuthStore((state) => state.accessToken);
  const queryClient = useQueryClient();
  const queryKey = ["favorites", movieId];
  const status = useQuery({ queryKey, queryFn: ({ signal }) => getFavoriteStatus(movieId, signal), enabled: Boolean(token), retry: false });
  const mutation = useMutation({
    mutationFn: (isFavorite: boolean) => isFavorite ? deleteFavorite(movieId) : addFavorite(movieId),
    onMutate: async () => { await queryClient.cancelQueries({ queryKey, exact: true }); },
    onSuccess: async (_response, wasFavorite) => {
      if (token !== useAuthStore.getState().accessToken) return;
      // 성공 이후 반영한다. 낙관적 업데이트가 아니므로 실패 시 기존 상태를 유지한다.
      queryClient.setQueryData(queryKey, { isFavorite: !wasFavorite });
      await queryClient.invalidateQueries({ queryKey: ["favorites", "list"] });
    },
    onError: () => {
      if (token === useAuthStore.getState().accessToken) void queryClient.invalidateQueries({ queryKey, exact: true });
    },
  });
  return { status, mutation };
}
