import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMeQuery } from "../../hooks/use-me-query";
import { useRatings } from "../../hooks/use-ratings";
import { useAuthStore } from "../../stores/auth-store";
import type { MemberRating } from "../../api/members";

function RatingForm({ movieId, rating, actions }: {
  movieId: number;
  rating: MemberRating | undefined;
  actions: ReturnType<typeof useRatings>;
}) {
  const [score, setScore] = useState(rating?.score ?? 5);
  const [comment, setComment] = useState(rating?.comment ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { create, update, remove } = actions;
  const pending = create.isPending || update.isPending || remove.isPending;
  const resetFeedback = () => { create.reset(); update.reset(); remove.reset(); };
  return <form className="space-y-4" onSubmit={(event) => {
    event.preventDefault();
    if (pending || !Number.isInteger(score) || score < 1 || score > 5 || comment.length > 500) return;
    resetFeedback();
    const body = { score, comment: comment.trim() };
    if (rating) update.mutate({ ratingId: rating.ratingId, ...body });
    else create.mutate({ movieId, ...body });
  }}>
    <fieldset disabled={pending} className="space-y-4">
      <label className="block text-sm" htmlFor="rating-score">별점
        <select id="rating-score" value={score} onChange={(event) => { setScore(Number(event.target.value)); resetFeedback(); }} className="ml-3 rounded border border-gray-300 p-2">
          {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value}점</option>)}
        </select>
      </label>
      <label className="block text-sm" htmlFor="rating-comment">한줄평
        <textarea id="rating-comment" value={comment} maxLength={500} onChange={(event) => { setComment(event.target.value); resetFeedback(); }} className="mt-2 block w-full rounded border border-gray-300 p-3" placeholder="영화에 대한 감상을 남겨 주세요." />
      </label>
      <button type="submit" className="rounded bg-[#536be8] px-4 py-2 text-sm text-white">{pending ? "처리 중" : rating ? "평점 수정" : "평점 등록"}</button>
      {rating && <button type="button" onClick={() => setConfirmDelete(true)} className="ml-3 text-sm text-red-700">평점 삭제</button>}
      {rating && confirmDelete && <div className="rounded border border-red-200 p-3 text-sm">
        <p>평점을 삭제할까요?</p>
        <button type="button" onClick={() => { resetFeedback(); remove.mutate(rating.ratingId); }} className="mr-4 mt-2 text-red-700">삭제 확인</button>
        <button type="button" onClick={() => setConfirmDelete(false)}>취소</button>
      </div>}
    </fieldset>
    {(create.isError || update.isError || remove.isError) && <p role="alert" className="text-sm text-red-700">평점을 변경하지 못했어요. 다시 시도해 주세요.</p>}
    {(create.isSuccess || update.isSuccess || remove.isSuccess) && <p role="status" className="text-sm text-green-800">변경 내용을 저장했어요.</p>}
  </form>;
}

export function RatingEditor({ movieId }: { movieId: number }) {
  const token = useAuthStore((state) => state.accessToken);
  const me = useMeQuery();
  const actions = useRatings(me.data?.memberId);
  const rating = actions.ratings.data?.find((item) => item.movieId === movieId);
  return <section className="mx-auto max-w-[1180px] px-6">
    <div className="rounded-xl bg-white p-6">
      <h2 className="mb-4 text-lg font-semibold">내 평점</h2>
      {!token ? <Link to="/login" className="text-sm text-[#536be8]">로그인하고 평점 남기기</Link>
        : me.isLoading || actions.ratings.isLoading ? <p role="status">내 평점을 불러오는 중이에요.</p>
        : me.isError || actions.ratings.isError ? <p role="alert">내 평점을 불러오지 못했어요. <button onClick={() => { void me.refetch(); if (me.data) void actions.ratings.refetch(); }}>다시 시도</button></p>
        : me.data && actions.ratings.data ? <RatingForm key={`${me.data.memberId}:${movieId}:${rating?.ratingId ?? "new"}`} movieId={movieId} rating={rating} actions={actions} /> : null}
    </div>
  </section>;
}
