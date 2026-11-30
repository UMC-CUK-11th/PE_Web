import type { StateStorage } from "zustand/middleware";

const serverStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

export function getBrowserStorage(kind: "local" | "session"): StateStorage {
  if (typeof window === "undefined") return serverStorage;
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return serverStorage;
  }
}
