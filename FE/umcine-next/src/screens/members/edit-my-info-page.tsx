import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMyInfo, updateMyInfo } from "../../api/members/me";

const inputClassName = "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

export function EditMyInfoPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const memberQuery = useQuery({ queryKey: ["members", "me"], queryFn: getMyInfo, retry: false });
  const [nickname, setNickname] = useState("");
  useEffect(() => {
    if (memberQuery.data) setNickname(memberQuery.data.result.nickname);
  }, [memberQuery.data]);
  const updateMutation = useMutation({
    mutationFn: updateMyInfo,
    onSuccess: async (response) => {
      queryClient.setQueryData(["members", "me"], response);
      router.push("/mypage");
    },
  });
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = nickname.trim();
    if (value.length < 2 || value.length > 12) return;
    updateMutation.mutate(value);
  };

  return <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
    <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <Link href="/mypage" className="text-sm font-semibold text-blue-700">← 마이페이지</Link>
      <h1 className="mt-5 text-3xl font-extrabold">내 정보 수정</h1>
      {memberQuery.isPending ? <p className="py-8 text-slate-500">내 정보를 불러오는 중이에요.</p>
        : memberQuery.isError ? <p role="alert" className="py-8 text-rose-700">내 정보를 불러오지 못했어요.</p>
        : <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div><label htmlFor="edit-email" className="text-sm font-semibold">이메일</label><input id="edit-email" type="email" value={memberQuery.data.result.email} disabled className={`${inputClassName} disabled:bg-slate-100`} /></div>
          <div><label htmlFor="edit-nickname" className="text-sm font-semibold">닉네임</label><input id="edit-nickname" value={nickname} onChange={(event) => setNickname(event.target.value)} minLength={2} maxLength={12} required className={inputClassName} /></div>
          {nickname.trim().length > 0 && (nickname.trim().length < 2 || nickname.trim().length > 12) && <p className="text-sm text-rose-600">닉네임은 2자 이상 12자 이하로 입력해 주세요.</p>}
          {updateMutation.isError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">수정하지 못했어요. 중복 닉네임인지 확인해 주세요.</p>}
          <button type="submit" disabled={updateMutation.isPending || nickname.trim().length < 2 || nickname.trim().length > 12} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">{updateMutation.isPending ? "저장 중" : "저장"}</button>
        </form>}
    </section>
  </main>;
}
