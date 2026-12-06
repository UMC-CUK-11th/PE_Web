"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AuthStore {
  accessToken: string | null;
  hydrated: boolean;
  setHydrated: () => void;
  setAccessToken: (accessToken: string | null) => void;
}

export const useAuthStore = create<AuthStore>()(persist(
  (set) => ({ accessToken: null, hydrated: false, setHydrated: () => set({ hydrated: true }), setAccessToken: (accessToken) => set({ accessToken }) }),
  {
    name: "umcine-auth-store",
    skipHydration: true,
    storage: createJSONStorage(() => localStorage),
    partialize: (state) => ({ accessToken: state.accessToken }),
  },
));
