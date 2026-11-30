import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 기존 로컬 설정도 Next.js에서 읽을 수 있도록 공개 변수 이름을 연결한다.
  env: {
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.VITE_API_BASE_URL ?? "",
    NEXT_PUBLIC_BACKEND_API_BASE_URL: process.env.NEXT_PUBLIC_BACKEND_API_BASE_URL ?? process.env.VITE_BACKEND_API_BASE_URL ?? "",
    NEXT_PUBLIC_TMDB_API_BASE_URL: process.env.NEXT_PUBLIC_TMDB_API_BASE_URL ?? process.env.VITE_TMDB_API_BASE_URL ?? "",
    NEXT_PUBLIC_TMDB_ACCESS_TOKEN: process.env.NEXT_PUBLIC_TMDB_ACCESS_TOKEN ?? process.env.VITE_TMDB_ACCESS_TOKEN ?? "",
  },
};

export default nextConfig;
