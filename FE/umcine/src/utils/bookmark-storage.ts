import { getBrowserStorage } from "./browser-storage";

const BOOKMARK_STORAGE_KEY = "umcine-bookmarks";
const BOOKMARK_EVENT = "umcine-bookmarks-changed";

export function parseBookmarkIds(storedValue: string | null): number[] {
  if (!storedValue) return [];

  try {
    const parsedValue: unknown = JSON.parse(storedValue);
    if (!Array.isArray(parsedValue)) return [];

    return parsedValue.filter(
      (movieId): movieId is number =>
        typeof movieId === "number" && Number.isInteger(movieId) && movieId > 0,
    );
  } catch {
    return [];
  }
}

export function getBookmarkSnapshot() {
  return getBrowserStorage("local").getItem(BOOKMARK_STORAGE_KEY) as string | null;
}

export function getServerBookmarkSnapshot() {
  return null;
}

export function readBookmarkIds(): number[] {
  return parseBookmarkIds(getBookmarkSnapshot());
}

export function subscribeBookmarkIds(onChange: () => void) {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener("storage", onChange);
  window.addEventListener(BOOKMARK_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(BOOKMARK_EVENT, onChange);
  };
}

export function saveBookmarkIds(movieIds: number[]) {
  getBrowserStorage("local").setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(movieIds));
  if (typeof window !== "undefined") window.dispatchEvent(new Event(BOOKMARK_EVENT));
}
