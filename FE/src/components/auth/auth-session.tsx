"use client";

import { useEffect } from "react";

import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../../stores/auth-store";

export function AuthSession() {
  const token = useAuthStore(state => state.accessToken);
  const hydrated = useAuthStore(state => state.hydrated);

  const queryClient = useQueryClient();
  useEffect(() => {
    async function restoreSession() {
      try {
        await useAuthStore.persist.rehydrate();
      } finally {
        useAuthStore.getState().markHydrated();
      }
    }
    void restoreSession();
  }, []);
  useEffect(() => {
    if (hydrated && !token) {
      for (const queryKey of [["members", "me"], ["favorites"], ["ratings", "mine"]]) {
        void queryClient.cancelQueries({ queryKey });
        queryClient.removeQueries({ queryKey });
      }
    }
  }, [token, hydrated, queryClient]);
  return null;
}
