"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthCard, AuthField } from "../../components/auth/auth-ui";
import { useMeQuery } from "../../hooks/use-me-query";
import { useUpdateMeMutation } from "../../hooks/use-update-me-mutation";
import type { MemberInfo } from "../../api/members/me";

function ProfileForm({ profile }: { profile: MemberInfo }) {
  const [nickname, setNickname] = useState(profile.nickname);
  const mutation = useUpdateMeMutation();
  const isValid = nickname.trim().length >= 2 && nickname.trim().length <= 12;
  return <form onSubmit={(event) => {
      event.preventDefault();
      if (isValid && !mutation.isPending) mutation.mutate({ nickname: nickname.trim() });
    }} className="space-y-5">
      <AuthField id="profile-email" label="이메일" type="email" value={profile.email} readOnly hint="이메일은 변경할 수 없어요." />
      <AuthField id="profile-nickname" label="닉네임" value={nickname} autoComplete="nickname" disabled={mutation.isPending}
        onChange={(event) => { setNickname(event.target.value); mutation.reset(); }}
        error={nickname.length > 0 && !isValid ? "닉네임은 2~12자로 입력해 주세요." : undefined} hint="2~12자로 입력해 주세요." />
      {mutation.isSuccess && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">닉네임을 저장했어요.</p>}
      {mutation.isError && <p role="alert" className="text-sm text-red-700">저장하지 못했어요. 닉네임 중복 여부와 서버 연결을 확인해 주세요.</p>}
      <button type="submit" disabled={!isValid || mutation.isPending || mutation.isSuccess} className="w-full rounded-lg bg-[#536be8] py-3 text-sm font-semibold text-white disabled:bg-gray-200 disabled:text-gray-500">{mutation.isPending ? "저장 중" : "저장하기"}</button>
      <Link href="/mypage" className="block text-center text-sm text-gray-500">내 정보로 돌아가기</Link>
    </form>;
}

export function EditMyPage() {
  const me = useMeQuery();
  return <AuthCard title="내 정보 수정" description="닉네임을 변경하고 저장해 주세요.">
    {me.isLoading ? <p role="status">내 정보를 불러오는 중이에요.</p>
      : me.data ? <ProfileForm key={me.data.memberId} profile={me.data} />
      : <p role="alert">내 정보를 불러오지 못했어요. <button onClick={() => void me.refetch()}>다시 시도</button></p>}
  </AuthCard>;
}
