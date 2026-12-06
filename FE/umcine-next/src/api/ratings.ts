import { authApi } from "./auth-api";
import type { MemberRating } from "./members";

export interface RatingInput { score: number; comment: string }
export function createRating(body: RatingInput & { movieId: number }) {
  return authApi.post("ratings", { json: body }).json<{ result: MemberRating }>();
}
export function updateRating({ ratingId, ...body }: RatingInput & { ratingId: number }) {
  return authApi.patch(`ratings/${ratingId}`, { json: body }).json<{ result: MemberRating }>();
}
export function deleteRating(ratingId: number) {
  return authApi.delete(`ratings/${ratingId}`).json();
}
