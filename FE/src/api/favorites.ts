import { apiClient } from "./api-client";

export interface FavoriteItem {
  movieId: number;
  createdAt?: string;
  title?: string;
  movieTitle?: string;
}

interface ApiEnvelope<T> {
  isSuccess: boolean;
  code: string;
  message: string;
  result: T;
}

export async function getFavorites(): Promise<FavoriteItem[]> {
  const response = await apiClient.get("favorites").json<ApiEnvelope<unknown> | unknown[]>();
  const result = Array.isArray(response) ? response : (response as ApiEnvelope<unknown>).result;
  const items = Array.isArray(result) ? result : [];
  return items.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const value = item as Record<string, unknown>;
    const movieId = Number(value.movieId ?? value.movie_id ?? value.id);
    if (!Number.isSafeInteger(movieId) || movieId < 1) return [];
    return [{
      movieId,
      createdAt: typeof value.createdAt === "string" ? value.createdAt : undefined,
      title: typeof value.title === "string" ? value.title : undefined,
      movieTitle: typeof value.movieTitle === "string" ? value.movieTitle : undefined,
    }];
  });
}

export async function getFavorite(movieId: number): Promise<boolean> {
  const response = await apiClient.get(`favorites/${movieId}`).json<ApiEnvelope<unknown> | unknown>();
  const result = response && typeof response === "object" && "result" in response
    ? (response as ApiEnvelope<unknown>).result
    : response;
  if (typeof result === "boolean") return result;
  if (result && typeof result === "object") {
    const value = result as Record<string, unknown>;
    return Boolean(value.isFavorite ?? value.favorite ?? value.isLiked ?? value.available);
  }
  return false;
}

export function addFavorite(movieId: number) {
  return apiClient.post("favorites", { json: { movieId } });
}

export function removeFavorite(movieId: number) {
  return apiClient.delete(`favorites/${movieId}`);
}
