type Context = { params: Promise<{ path: string[] }> };

const noStore = { "Cache-Control": "private, no-store" };
const routes: Record<string, RegExp> = {
  GET: /^(members\/(me|email\/[^/]+|nickname\/[^/]+|[1-9]\d*\/ratings)|favorites(\/[1-9]\d*)?)$/,
  POST: /^(members|auth\/login|ratings|favorites|movie-records)$/,
  PATCH: /^(members\/me|ratings\/[1-9]\d*)$/,
  DELETE: /^(ratings\/[1-9]\d*|favorites\/[1-9]\d*)$/,
};

async function forward(request: Request, { params }: Context) {
  const { path } = await params;
  if (path.some(part => part === "." || part === ".." || /[/\\]/.test(part)) || !routes[request.method]?.test(path.join("/"))) {
    return Response.json({ message: "지원하지 않는 API 경로예요." }, { status: 404, headers: noStore });
  }

  // NEXT_PUBLIC_API_BASE_URL is accepted only for existing local development settings.
  const base = process.env.BACKEND_API_BASE_URL || (process.env.NODE_ENV === "development"
    ? process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8080" : undefined);
  if (!base) {
    return Response.json({ message: "서버의 API 연결 설정을 확인해 주세요." }, { status: 503, headers: noStore });
  }

  try {
    const url = new URL(base);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
      throw new Error("Invalid backend origin");
    }
    url.pathname = "/" + path.map(encodeURIComponent).join("/");
    url.search = new URL(request.url).search;
    const headers = new Headers({ Accept: "application/json" });
    for (const name of ["Authorization", "Content-Type"]) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }
    const response = await fetch(url, {
      method: request.method,
      headers,
      body: request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer(),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });
    // Never redirect a Bearer request to another host or cache a member's response.
    if (response.status >= 300 && response.status < 400) throw new Error("Unexpected backend redirect");
    return new Response(response.body, {
      status: response.status,
      headers: { ...noStore, "Content-Type": response.headers.get("Content-Type") || "application/json" },
    });
  } catch {
    return Response.json({ message: "API 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요." }, { status: 502, headers: noStore });
  }
}

export { forward as GET, forward as POST, forward as PATCH, forward as DELETE };
