import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login } from "../../api/auth/login";
import { useAuthStore } from "../../stores/auth-store";

const inputClassName = "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const queryClient = useQueryClient();
  const router = useRouter();
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: async (response) => {
      setAccessToken(response.result.accessToken);
      await queryClient.invalidateQueries({ queryKey: ["members", "me"] });
      router.push("/");
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    loginMutation.mutate({ email: email.trim(), password });
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
      <section className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="mb-8 text-center">
          <p className="text-sm font-bold text-blue-700">UMCine</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">로그인</h1>
          <p className="mt-3 text-sm text-slate-500">다시 만나서 반가워요.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="login-email" className="text-sm font-semibold">이메일</label>
            <input id="login-email" type="email" autoComplete="email" required value={email}
              onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" className={inputClassName} />
          </div>
          <div>
            <label htmlFor="login-password" className="text-sm font-semibold">비밀번호</label>
            <input id="login-password" type="password" autoComplete="current-password" required value={password}
              onChange={(event) => setPassword(event.target.value)} placeholder="비밀번호를 입력해 주세요" className={inputClassName} />
          </div>
          {loginMutation.isError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">로그인에 실패했어요. 이메일과 비밀번호를 확인해 주세요.</p>}
          <button type="submit" disabled={loginMutation.isPending} className="w-full rounded-xl bg-blue-600 px-4 py-3.5 font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">{loginMutation.isPending ? "로그인 중" : "로그인"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">아직 계정이 없나요? <Link href="/signup" className="font-bold text-blue-700 hover:underline">회원가입</Link></p>
      </section>
    </main>
  );
}
