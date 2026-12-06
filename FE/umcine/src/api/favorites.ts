import { authApi } from "./auth-api";

export interface Favorite { favoriteId: number; movieId: number; createdAt: string }
export async function getFavorites(signal?: AbortSignal) {
  const response = await authApi.get("favorites", { signal }).json<{ result: Favorite[] }>();
  return response.result;
}
export async function getFavoriteStatus(movieId: number, signal?: AbortSignal) {
  const response = await authApi.get(`favorites/${movieId}`, { signal }).json<{ result: { isFavorite: boolean } }>();
  return response.result;
}
export function addFavorite(movieId: number) {
  return authApi.post("favorites", { json: { movieId } }).json<{ result: Favorite }>();
}
export function deleteFavorite(movieId: number) {
  return authApi.delete(`favorites/${movieId}`).json();
}
