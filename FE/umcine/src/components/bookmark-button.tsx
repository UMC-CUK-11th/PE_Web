import { Link } from "@tanstack/react-router";
import { useFavorite } from "../hooks/use-favorites";
import { useAuthStore } from "../stores/auth-store";

export function BookmarkButton({ movieId }: { movieId: number }) {
  const token = useAuthStore((state) => state.accessToken);
  const { status, mutation } = useFavorite(movieId);
  if (!token) return <Link to="/login" className="inline-block py-2 text-xs text-[#536be8]">로그인하고 즐겨찾기</Link>;
  if (status.isError) return <button type="button" onClick={() => void status.refetch()} className="py-2 text-xs text-red-700">즐겨찾기 조회 재시도</button>;
  const isFavorite = status.data?.isFavorite ?? false;
  return <div>
    <button type="button" aria-pressed={isFavorite} disabled={status.isLoading || !status.data || mutation.isPending}
      onClick={() => mutation.mutate(isFavorite)} className="rounded border border-indigo-200 px-3 py-2 text-xs text-[#536be8] disabled:opacity-50">
      {mutation.isPending ? "저장 중" : status.isLoading ? "확인 중" : isFavorite ? "즐겨찾기 해제" : "즐겨찾기 추가"}
    </button>
    {mutation.isError && <p role="alert" className="mt-1 text-xs text-red-700">변경하지 못했어요. 다시 시도해 주세요.</p>}
  </div>;
}
