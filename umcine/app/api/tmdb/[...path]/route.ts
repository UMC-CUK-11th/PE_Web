import { NextResponse, type NextRequest } from 'next/server';

const apiBaseUrl = process.env.TMDB_API_BASE_URL ?? process.env.VITE_TMDB_API_BASE_URL;
const accessToken = process.env.TMDB_ACCESS_TOKEN ?? process.env.VITE_TMDB_ACCESS_TOKEN;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  if (!apiBaseUrl || !accessToken) {
    return NextResponse.json(
      { message: 'TMDB 환경 변수가 필요해요.' },
      { status: 503 },
    );
  }

  const { path } = await params;
  const endpoint = path.join('/');
  if (!/^movie\/(popular|\d+)$|^search\/movie$/.test(endpoint)) {
    return NextResponse.json({ message: '지원하지 않는 TMDB 요청이에요.' }, { status: 404 });
  }

  const target = new URL(endpoint, `${apiBaseUrl.replace(/\/$/, '')}/`);
  request.nextUrl.searchParams.forEach((value, key) => {
    target.searchParams.set(key, value);
  });

  const response = await fetch(target, {
    headers: { Authorization: `Bearer ${accessToken}` },
    next: { revalidate: 300 },
  });
  const body = await response.text();

  return new NextResponse(body, {
    status: response.status,
    headers: { 'Content-Type': response.headers.get('Content-Type') ?? 'application/json' },
  });
}
