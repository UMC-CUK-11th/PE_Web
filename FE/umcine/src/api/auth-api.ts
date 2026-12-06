import { useAuthStore } from "../stores/auth-store";
import { apiClient } from "./api-client";

export const authApi = apiClient.extend({
  hooks: {
    beforeRequest: [({ request }) => {
      const token = useAuthStore.getState().accessToken;
      if (token) request.headers.set("Authorization", `Bearer ${token}`);
    }],
    afterResponse: [({ request, response }) => {
      const token = useAuthStore.getState().accessToken;
      // 이전 세션의 늦은 401 응답이 새 세션을 로그아웃시키지 않게 한다.
      if (response.status === 401 && token && request.headers.get("Authorization") === `Bearer ${token}`) {
        useAuthStore.getState().setAccessToken(null);
      }
    }],
  },
});
