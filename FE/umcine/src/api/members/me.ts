import { authApi } from "../auth-api";

export interface MemberInfo {
  memberId: number;
  email: string;
  nickname: string;
  createdAt: string;
}
export async function getMe(signal?: AbortSignal) {
  const response = await authApi.get("members/me", { signal }).json<{ result: MemberInfo }>();
  return response.result;
}
