import { fetchTmdb } from "../../../../server/tmdb";
export async function GET(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const endpoint = path.join("/");
  if (!/^(movie\/(popular|[1-9]\d*)|search\/movie)$/.test(endpoint)) {
    return Response.json({ message: "지원하지 않는 영화 경로예요." }, { status: 404 });
  }
  try {
    const response = await fetchTmdb(endpoint, new URL(request.url).searchParams);
    return new Response(await response.text(), { status: response.status, headers: { "Content-Type": "application/json" } });
  } catch {
    return Response.json({ message: "영화 서버에 연결하지 못했어요." }, { status: 502 });
  }
}
