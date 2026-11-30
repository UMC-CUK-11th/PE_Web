# UMCine — Next.js App Router

기존 Vite + TanStack Router 프로젝트를 Next.js 16 App Router로 이전했습니다. 영화 목록·페이지 이동·검색·상세·회원가입·로그인·평점 등록/수정/삭제·로컬 즐겨찾기와 프로필 화면을 유지합니다.

## 실행

Node.js 20.9 이상과 pnpm이 필요합니다. 기존 .env.local의 변수 이름은 마이그레이션 과정에서 변환했습니다. 새 환경에서는 .env.example을 .env.local로 복사하고 TMDB 읽기 토큰을 입력하세요.

- pnpm install --frozen-lockfile: 잠금 파일에 맞춰 의존성 설치
- pnpm dev: http://localhost:5173 개발 서버
- pnpm build: 배포용 빌드와 Next.js 타입 검사
- pnpm start: http://localhost:5173 배포용 서버
- pnpm lint: Next.js ESLint 규칙 검사
- pnpm test:migration: 실행 중인 배포 서버의 URL 직접 접근·SSR 검사 10개
- pnpm typecheck: TypeScript 검사(최초에는 pnpm build로 Next.js 타입 생성)

백엔드는 기존 http://localhost:3000을 사용합니다. 프론트엔드 포트를 5173으로 유지하여 기존 백엔드 CORS 설정을 그대로 사용합니다.

## 환경 변수

- NEXT_PUBLIC_TMDB_API_BASE_URL: TMDB API 주소
- NEXT_PUBLIC_TMDB_ACCESS_TOKEN: 기존 브라우저 TMDB 요청의 읽기 토큰
- NEXT_PUBLIC_API_BASE_URL: 회원·로그인·평점 API 서버 주소

.env.local은 Git에서 제외합니다. NEXT_PUBLIC_ 변수는 브라우저에서 사용하는 값이므로 빌드 결과에 포함됩니다. 백엔드 JWT_SECRET 같은 서버 비밀값을 여기에 넣지 마세요.

## 경로와 화면 파일

| URL | Next.js 경로 | 화면 컴포넌트 |
| --- | --- | --- |
| / | src/app/page.tsx | src/views/movies/movie-list-page.tsx |
| /search?query=영화명 | src/app/search/page.tsx | src/views/movies/search-page.tsx |
| /movies/영화ID | src/app/movies/[movieId]/page.tsx | src/views/movies/movie-detail-page.tsx |
| /login | src/app/login/page.tsx | src/views/auth/login-page.tsx |
| /signup | src/app/signup/page.tsx | src/views/auth/signup-page.tsx |
| /mypage | src/app/mypage/page.tsx | src/views/member/my-page.tsx |
| /mypage/edit | src/app/mypage/edit/page.tsx | src/views/member/edit-profile-page.tsx |

Next.js는 src/pages도 라우터로 처리하므로 기존 화면 파일은 이름과 내용을 유지하며 src/views로 이동했습니다. src/routes와 routeTree.gen.ts는 더 이상 사용하지 않습니다.

## Server / Client 경계

- Server Component: src/app의 layout.tsx, page.tsx, not-found.tsx와 정적인 Footer. URL의 params와 searchParams는 해당 서버 페이지에서 읽어 화면에 전달합니다.
- Client Component: 상호작용·React Query·Zustand를 사용하는 화면, Header, 영화 카드/평점/페이지 버튼. 각 진입점에 use client를 선언했습니다.
- src/app/providers.tsx: 앱마다 별도의 QueryClient를 만들고, 브라우저 마운트 이후 Zustand persist를 복원합니다. 개발 모드에서 Query 개발자 도구를 표시합니다.
- 세 저장소는 skipHydration을 사용합니다. 프로필 편집은 복원 완료 후 마운트하므로 새로고침 시 닉네임 입력값도 유지됩니다.
- 목록의 기존 로컬 즐겨찾기는 useSyncExternalStore로 구독합니다. 서버 스냅샷은 비어 있고 브라우저 저장값은 hydration 이후 적용됩니다.

## 라우터 API 변경

| 이전 | 현재 |
| --- | --- |
| TanStack Link의 to / params | next/link의 href |
| useNavigate | next/navigation의 useRouter().push |
| 상세 useParams | 서버 페이지의 비동기 params |
| 검색 useSearch | 서버 페이지의 비동기 searchParams |
| activeProps | usePathname 기반 활성 링크 표시 |
| createRoot / RouterProvider | src/app/layout.tsx와 파일 기반 라우팅 |
| import.meta.env.VITE_* | process.env.NEXT_PUBLIC_* |

React Query는 서버 데이터 요청/캐시에 계속 사용합니다. TanStack Router 의존성과 Vite 설정은 제거했고 Tailwind CSS는 PostCSS 플러그인으로 연결했습니다. TMDB 이미지의 기존 크기와 화면 디자인은 유지했습니다.

## 마이그레이션 전 백업

변경 전 ZIP은 Git 저장소 밖의 로컬 백업 폴더에 보관했습니다. 소스, public, 설정, 잠금 파일, .env.local과 기존 문서를 포함하며 110개 파일의 SHA-256 해시를 검증했습니다. node_modules와 빌드 캐시는 다시 만들 수 있으므로 제외했습니다. 압축본 경로는 작업 완료 안내에서 확인할 수 있습니다.

복원할 때는 먼저 실행 중인 개발 서버를 종료하고 ZIP을 빈 별도 폴더에 푼 뒤 pnpm install --frozen-lockfile을 실행하세요. 원래 폴더에 단순 덮어쓰면 새 src/app 파일 등이 남으므로 별도 폴더에서 원본을 확인하는 방식이 안전합니다. ZIP에는 로컬 환경 변수도 있으므로 Git에 추가하지 마세요.

## 기능 범위

회원가입·실제 로그인·내 평점 API는 기존 백엔드를 사용합니다. 마이페이지의 샘플 즐겨찾기와 로컬 프로필 편집 등 아직 서버 연결 전이었던 동작은 기존 범위를 유지하며, 이번 이전 과정에서 새 백엔드 API를 추가하지 않았습니다.

## 공식 참고 자료

- https://nextjs.org/docs/app/guides/migrating/from-vite
- https://nextjs.org/docs/app/getting-started/server-and-client-components
- https://nextjs.org/docs/app/api-reference/file-conventions/page
