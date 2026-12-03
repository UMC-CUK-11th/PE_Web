import ky from "ky";
import { env } from "../config/env";

// 토큰은 서버의 중계 경로(src/app/api/tmdb)가 붙이므로 브라우저 요청에는 넣지 않는다
export const tmdbClient = ky.create({
  baseUrl: `${env.tmdbApiBaseUrl}/`,
});
