import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { checkEmailDuplicate } from "../../api/members/check-email-duplicate";
import { checkNicknameDuplicate } from "../../api/members/check-nickname-duplicate";
import { signup } from "../../api/members/signup";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]{8,}$/;

const DEFAULT_FORM = {
  email: "",
  nickname: "",
  password: "",
  passwordConfirm: "",
};

type FormKey = keyof typeof DEFAULT_FORM;
type DuplicateKey = "email" | "nickname";
type DuplicateStatus = { isChecking: boolean; isAvailable: boolean };

const EMPTY_DUPLICATE_STATUS: DuplicateStatus = {
  isChecking: false,
  isAvailable: false,
};

const inputClassName = "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-100";

export function SignupPage() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [duplicateCheck, setDuplicateCheck] = useState({
    email: EMPTY_DUPLICATE_STATUS,
    nickname: EMPTY_DUPLICATE_STATUS,
  });
  const router = useRouter();
  const signupMutation = useMutation({
    mutationFn: signup,
    onSuccess: async (response) => {
      window.alert(response.message);
      router.push("/login");
    },
  });

  const normalizedEmail = form.email.trim();
  const normalizedNickname = form.nickname.trim();
  const isEmailValid = EMAIL_REGEX.test(normalizedEmail);
  const isNicknameValid = normalizedNickname.length >= 2 && normalizedNickname.length <= 12;
  const isPasswordValid = PASSWORD_REGEX.test(form.password);
  const isPasswordConfirmValid = form.passwordConfirm.length > 0 && form.password === form.passwordConfirm;
  const isFormValid = isEmailValid && isNicknameValid && isPasswordValid && isPasswordConfirmValid;
  const canSubmit = isFormValid && duplicateCheck.email.isAvailable && duplicateCheck.nickname.isAvailable;

  const handleChangeField = (key: FormKey, value: string) => {
    if ((key === "email" || key === "nickname") && duplicateCheck[key].isChecking) return;
    if (key === "email" || key === "nickname") {
      setDuplicateCheck((previous) => ({ ...previous, [key]: EMPTY_DUPLICATE_STATUS }));
    }
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const handleCheckDuplicate = async (key: DuplicateKey) => {
    const isValid = key === "email" ? isEmailValid : isNicknameValid;
    if (!isValid || duplicateCheck[key].isChecking) return;

    const label = key === "email" ? "이메일" : "닉네임";
    const value = key === "email" ? normalizedEmail : normalizedNickname;
    setDuplicateCheck((previous) => ({
      ...previous,
      [key]: { isChecking: true, isAvailable: false },
    }));

    try {
      const response = key === "email"
        ? await checkEmailDuplicate(value)
        : await checkNicknameDuplicate(value);
      setDuplicateCheck((previous) => ({
        ...previous,
        [key]: { isChecking: false, isAvailable: response.available },
      }));
      window.alert(response.available ? `사용할 수 있는 ${label}이에요.` : `이미 사용 중인 ${label}이에요.`);
    } catch {
      setDuplicateCheck((previous) => ({
        ...previous,
        [key]: { isChecking: false, isAvailable: false },
      }));
      window.alert("중복 확인에 실패했어요. 다시 시도해 주세요.");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || signupMutation.isPending) return;
    signupMutation.mutate({
        email: normalizedEmail,
        nickname: normalizedNickname,
        password: form.password,
      });
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
      <section className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="mb-8 text-center">
          <p className="text-sm font-bold text-blue-700">UMCine</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">회원가입</h1>
          <p className="mt-3 text-sm text-slate-500">간단한 정보로 영화 이야기를 시작해요.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="signup-email" className="text-sm font-semibold">이메일</label>
            <div className="flex gap-2">
              <input id="signup-email" type="email" autoComplete="email" value={form.email}
                onChange={(event) => handleChangeField("email", event.target.value)}
                disabled={duplicateCheck.email.isChecking} placeholder="name@example.com" className={inputClassName} />
              <button type="button" disabled={!isEmailValid || duplicateCheck.email.isChecking}
                onClick={() => void handleCheckDuplicate("email")}
                className="mt-2 shrink-0 rounded-xl bg-slate-100 px-4 text-sm font-bold text-slate-700 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50">
                {duplicateCheck.email.isChecking ? "확인 중" : "중복 확인"}
              </button>
            </div>
            {form.email.length > 0 && !isEmailValid && <p className="mt-2 text-sm text-rose-600">올바른 이메일 형식으로 입력해 주세요.</p>}
            {duplicateCheck.email.isAvailable && <p role="status" className="mt-2 text-sm text-emerald-700">사용할 수 있는 이메일이에요.</p>}
          </div>

          <div>
            <label htmlFor="signup-nickname" className="text-sm font-semibold">닉네임</label>
            <div className="flex gap-2">
              <input id="signup-nickname" type="text" autoComplete="nickname" value={form.nickname}
                onChange={(event) => handleChangeField("nickname", event.target.value)}
                disabled={duplicateCheck.nickname.isChecking} placeholder="2~12자" className={inputClassName} />
              <button type="button" disabled={!isNicknameValid || duplicateCheck.nickname.isChecking}
                onClick={() => void handleCheckDuplicate("nickname")}
                className="mt-2 shrink-0 rounded-xl bg-slate-100 px-4 text-sm font-bold text-slate-700 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50">
                {duplicateCheck.nickname.isChecking ? "확인 중" : "중복 확인"}
              </button>
            </div>
            {form.nickname.length > 0 && !isNicknameValid && <p className="mt-2 text-sm text-rose-600">닉네임은 2자 이상 12자 이하로 입력해 주세요.</p>}
            {duplicateCheck.nickname.isAvailable && <p role="status" className="mt-2 text-sm text-emerald-700">사용할 수 있는 닉네임이에요.</p>}
          </div>

          <div>
            <label htmlFor="signup-password" className="text-sm font-semibold">비밀번호</label>
            <input id="signup-password" type="password" autoComplete="new-password" value={form.password}
              onChange={(event) => handleChangeField("password", event.target.value)} placeholder="영문 대소문자, 숫자, 특수문자 포함 8자 이상" className={inputClassName} />
            {form.password.length > 0 && !isPasswordValid && <p className="mt-2 text-sm text-rose-600">대문자, 소문자, 숫자, 특수문자를 포함해 8자 이상 입력해 주세요.</p>}
          </div>

          <div>
            <label htmlFor="signup-password-confirm" className="text-sm font-semibold">비밀번호 확인</label>
            <input id="signup-password-confirm" type="password" autoComplete="new-password" value={form.passwordConfirm}
              onChange={(event) => handleChangeField("passwordConfirm", event.target.value)} placeholder="비밀번호를 다시 입력해 주세요" className={inputClassName} />
            {form.passwordConfirm.length > 0 && !isPasswordConfirmValid && <p className="mt-2 text-sm text-rose-600">비밀번호가 일치하지 않아요.</p>}
          </div>

          {signupMutation.isError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">회원가입에 실패했어요. 입력한 정보와 서버 연결을 확인해 주세요.</p>}
          <button type="submit" disabled={!canSubmit || signupMutation.isPending}
            className="w-full rounded-xl bg-blue-600 px-4 py-3.5 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300">
            {signupMutation.isPending ? "가입 중" : "가입하기"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">이미 계정이 있나요? <Link href="/login" className="font-bold text-blue-700 hover:underline">로그인</Link></p>
      </section>
    </main>
  );
}
