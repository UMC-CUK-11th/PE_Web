# UMCine Frontend

Next.js App Router, TypeScript, TanStack Query, Zustand를 사용한다.

## 실행

.env.example을 .env.local로 복사하고 값을 설정한다. TMDB_ACCESS_TOKEN과 BACKEND_API_BASE_URL은 서버에서만 사용한다.

```powershell
corepack.cmd pnpm@12.4.2 install --frozen-lockfile
corepack.cmd pnpm@12.4.2 dev
```

http://127.0.0.1:3000 에서 확인한다. 백엔드는 별도로 실행한다.

```powershell
corepack.cmd pnpm@12.4.2 build
corepack.cmd pnpm@12.4.2 start
corepack.cmd pnpm@12.4.2 lint
corepack.cmd pnpm@12.4.2 typecheck
```

src/app은 라우트와 레이아웃, src/screens는 화면 컴포넌트다. 브라우저의 백엔드 요청은 /api/backend, TMDB 요청은 /api/tmdb를 사용한다.

[API 명세](../../docs/api-spec.md) · [배포 및 운영](../../docs/deployment.md)
