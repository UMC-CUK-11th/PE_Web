import type { NextRequest } from "next/server";

const TMDB_BASE_URL = "https://api.themoviedb.org/3/";

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  const isPopular = path === "movie/popular";
  const isSearch = path === "search/movie";
  if (!isPopular && !isSearch && !/^movie\/[1-9]\d*$/.test(path)) {
    return Response.json({ message: "영화 조회 경로를 찾을 수 없어요." }, { status: 404 });
  }

  const token = process.env.TMDB_ACCESS_TOKEN?.trim() || process.env.VITE_TMDB_ACCESS_TOKEN?.trim();
  if (!token) {
    return Response.json({ message: "영화 조회를 사용할 수 없어요." }, { status: 503 });
  }

  const url = new URL(path, TMDB_BASE_URL);
  url.searchParams.set("language", "ko-KR");
  if (isPopular || isSearch) {
    const page = Number(request.nextUrl.searchParams.get("page") ?? "1");
    if (!Number.isInteger(page) || page < 1 || page > 500) {
      return Response.json({ message: "페이지 번호를 확인해 주세요." }, { status: 400 });
    }
    url.searchParams.set("page", String(page));
  }
  if (isSearch) {
    const query = request.nextUrl.searchParams.get("query")?.trim();
    if (!query || query.length > 250) {
      return Response.json({ message: "검색어를 확인해 주세요." }, { status: 400 });
    }
    url.searchParams.set("query", query);
    url.searchParams.set("include_adult", "false");
  }

  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) {
      return Response.json({ message: "영화 정보를 불러오지 못했어요." }, { status: response.status });
    }
    return Response.json(await response.json());
  } catch {
    return Response.json({ message: "영화 서버에 연결하지 못했어요." }, { status: 502 });
  }
}
