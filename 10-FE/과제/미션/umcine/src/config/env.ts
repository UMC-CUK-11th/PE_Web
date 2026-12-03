// NEXT_PUBLIC_ 값은 빌드할 때 브라우저 코드에 그대로 들어간다. 공개돼도 되는 주소만 여기에 둔다
// TMDB 토큰은 서버 전용 TMDB_ACCESS_TOKEN으로 옮기고 src/app/api/tmdb에서만 읽는다
const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export const env = {
  // 같은 사이트의 TMDB 중계 경로
  tmdbApiBaseUrl: "/api/tmdb",
  apiBaseUrl,
};
