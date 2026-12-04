// NEXT_PUBLIC_ 변수는 브라우저에 포함된다. 실제 토큰은 Git에서 제외되는 .env.local에 작성한다.
export const env = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || process.env.NEXT_PUBLIC_BACKEND_API_BASE_URL?.trim() || "http://localhost:8080",
  backendApiBaseUrl: process.env.NEXT_PUBLIC_BACKEND_API_BASE_URL?.trim() || "http://localhost:8080",
};
