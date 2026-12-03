import type { NextRequest } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/tmdb/[...path]">,
) {
  const { path } = await params;
  const endpoint = path.join("/");
  if (!/^(movie\/(popular|[1-9]\d*)|search\/movie)$/.test(endpoint)) {
    return Response.json({ message: "지원하지 않는 영화 조회입니다." }, { status: 404 });
  }

  const token = process.env.TMDB_ACCESS_TOKEN;
  if (!token) {
    return Response.json({ message: "영화 API 설정이 필요합니다." }, { status: 503 });
  }

  const baseUrl = process.env.TMDB_API_BASE_URL || "https://api.themoviedb.org/3";
  try {
    const url = new URL(endpoint, `${baseUrl.replace(/\/+$/, "")}/`);
    for (const key of ["query", "language", "page", "include_adult"]) {
      const value = request.nextUrl.searchParams.get(key);
      if (value !== null) url.searchParams.set(key, value);
    }
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
      redirect: "error",
    });
    if (!response.ok) {
      return Response.json({ message: "영화 API 요청에 실패했습니다." }, { status: response.status });
    }
    return Response.json(await response.json());
  } catch {
    return Response.json({ message: "영화 API에 연결하지 못했습니다." }, { status: 502 });
  }
}
