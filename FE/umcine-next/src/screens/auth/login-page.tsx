"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthCard, AuthField } from "../../components/auth/auth-ui";
import { useLoginMutation } from "../../hooks/use-login-mutation";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const loginMutation = useLoginMutation();
  const canSubmit = EMAIL_REGEX.test(email.trim()) && password.length > 0;
  return <AuthCard title="로그인" description="좋아하는 영화와 기록을 다시 만나보세요.">
    <form onSubmit={(event) => {
      event.preventDefault();
      if (canSubmit && !loginMutation.isPending) loginMutation.mutate({ email: email.trim(), password });
    }} className="space-y-5">
      <AuthField id="login-email" label="이메일" type="email" autoComplete="email" placeholder="example@email.com"
        disabled={loginMutation.isPending} value={email} onChange={(event) => { setEmail(event.target.value); loginMutation.reset(); }} />
      <AuthField id="login-password" label="비밀번호" type="password" autoComplete="current-password" placeholder="비밀번호를 입력해 주세요"
        disabled={loginMutation.isPending} value={password} onChange={(event) => { setPassword(event.target.value); loginMutation.reset(); }} />
      {loginMutation.isError && <p role="alert" className="text-sm text-red-700">로그인에 실패했어요. 이메일·비밀번호와 서버 연결을 확인해 주세요.</p>}
      <button type="submit" disabled={!canSubmit || loginMutation.isPending}
        className="w-full rounded-lg bg-[#536be8] py-3 text-sm font-semibold text-white disabled:bg-gray-200 disabled:text-gray-500">{loginMutation.isPending ? "로그인 중" : "로그인"}</button>
    </form>
    <p className="mt-6 text-center text-sm text-gray-500">아직 계정이 없으신가요? <Link href="/signup" className="ml-1 font-semibold text-[#536be8]">회원가입</Link></p>
  </AuthCard>;
}
