// 브라우저는 TMDB 대신 이 경로로 요청한다. TMDB 토큰은 서버 환경 변수에만 두고 여기서 붙인다
// 화면에서 쓰는 조회만 열어 두어 남이 내 토큰으로 다른 TMDB API를 부르지 못하게 한다
const allowedPaths = [/^movie\/popular$/, /^search\/movie$/, /^movie\/\d+$/];

export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  if (!allowedPaths.some((pattern) => pattern.test(path))) {
    return Response.json({ status_message: "지원하지 않는 TMDB 경로예요." }, { status: 404 });
  }

  const token = process.env.TMDB_ACCESS_TOKEN;
  if (!token) {
    return Response.json({ status_message: "TMDB_ACCESS_TOKEN이 설정되지 않았어요." }, { status: 500 });
  }

  const baseUrl = process.env.TMDB_API_BASE_URL ?? "https://api.themoviedb.org/3";
  const { search } = new URL(request.url);
  const response = await fetch(`${baseUrl}/${path}${search}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
  });

  return new Response(response.body, {
    status: response.status,
    headers: { "content-type": response.headers.get("content-type") ?? "application/json" },
  });
}
