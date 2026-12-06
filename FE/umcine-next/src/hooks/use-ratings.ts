"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMemberRatings } from "../api/members";
import { createRating, deleteRating, updateRating } from "../api/ratings";
import { useAuthStore } from "../stores/auth-store";

export function useRatings(memberId: number | undefined) {
  const token = useAuthStore((state) => state.accessToken);
  const queryClient = useQueryClient();
  const queryKey = ["members", memberId, "ratings"];
  const ratings = useQuery({ queryKey, queryFn: ({ signal }) => getMemberRatings(memberId!, signal), enabled: Boolean(token && memberId), retry: false });
  const refresh = async () => {
    if (token === useAuthStore.getState().accessToken) await queryClient.invalidateQueries({ queryKey });
  };
  const create = useMutation({ mutationFn: createRating, onSuccess: refresh, onError: refresh });
  const update = useMutation({ mutationFn: updateRating, onSuccess: refresh, onError: refresh });
  const remove = useMutation({ mutationFn: deleteRating, onSuccess: refresh, onError: refresh });
  return { ratings, create, update, remove };
}
