import { apiClient } from "../api-client";

export interface MemberInfo {
  email: string;
  nickname: string;
  createdAt: string;
}

export interface ApiEnvelope<T> {
  isSuccess: boolean;
  code: string;
  message: string;
  result: T;
}

export function getMyInfo() {
  return apiClient.get("members/me").json<ApiEnvelope<MemberInfo>>();
}

export function updateMyInfo(nickname: string) {
  return apiClient.patch("members/me", { json: { nickname } }).json<ApiEnvelope<MemberInfo>>();
}
