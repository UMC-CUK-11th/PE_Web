import { apiClient } from "./api-client";
import type { ApiEnvelope } from "./members/me";

export interface RatingItem {
  ratingId: number;
  movieId: number;
  score: number;
  comment: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface RatingRequest {
  movieId: number;
  score: number;
  comment: string;
}

export interface RatingUpdateRequest {
  score: number;
  comment: string;
}

export async function getMemberRatings(memberId: number): Promise<RatingItem[]> {
  const response = await apiClient.get(`members/${memberId}/ratings`).json<ApiEnvelope<unknown> | unknown[]>();
  const result = Array.isArray(response) ? response : (response as ApiEnvelope<unknown>).result;
  return Array.isArray(result) ? result as RatingItem[] : [];
}

export function createRating(body: RatingRequest) {
  return apiClient.post("ratings", { json: body }).json<ApiEnvelope<RatingItem>>();
}

export function updateRating(ratingId: number, body: RatingUpdateRequest) {
  return apiClient.patch(`ratings/${ratingId}`, { json: body }).json<ApiEnvelope<RatingItem>>();
}

export function deleteRating(ratingId: number) {
  return apiClient.delete(`ratings/${ratingId}`);
}
