"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateMe } from "../api/members/update-me";
import { useAuthStore } from "../stores/auth-store";

export function useUpdateMeMutation() {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.accessToken);
  return useMutation({
    mutationFn: updateMe,
    onMutate: async () => { await queryClient.cancelQueries({ queryKey: ["members", "me"] }); },
    onSuccess: (response) => {
      if (token !== useAuthStore.getState().accessToken) return;
      queryClient.setQueryData(["members", "me"], response.result);
    },
  });
}
