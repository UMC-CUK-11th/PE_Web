# UMCine

영화 검색, 회원 관리, 즐겨찾기와 평점을 제공하는 웹 서비스.

- 웹: https://umcine-week10.vercel.app
- API 문서: http://3.104.121.153:8080/swagger-ui/index.html

## 구성

| 경로 | 내용 |
| --- | --- |
| FE/umcine-next | Next.js App Router 프런트엔드 |
| FE/umcine | 이전 React·Vite 프런트엔드 |
| BE/movie | Spring Boot 3.5·Java 21 API |
| FE/week1-typescript, BE/study | 이전 주차 실습 |

## 로컬 실행

Node.js 24, pnpm 12.4.2, Java 21, MySQL이 필요하다.

프런트엔드는 FE/umcine-next/.env.example을 .env.local로 복사하고 TMDB 토큰과 로컬 API 주소를 설정한다.

```powershell
cd FE/umcine-next
corepack.cmd pnpm@12.4.2 install --frozen-lockfile
corepack.cmd pnpm@12.4.2 dev
```

프런트엔드 주소는 http://127.0.0.1:3000 이다.

MySQL에 umc_movie DB를 만들고 BE/movie/sql/schema.sql을 적용한다. 백엔드의 .env.local에는 DB_URL, DB_USER, DB_PASSWORD, JWT_SECRET을 설정한다.

```powershell
cd BE/movie
.\gradlew.bat bootRun
```

백엔드는 http://127.0.0.1:8080 에서 실행된다.

## 확인

- 프런트엔드: FE/umcine-next에서 pnpm build, pnpm lint, pnpm typecheck
- 백엔드: BE/movie에서 .\gradlew.bat test
- API 프록시 테스트: 루트에서 node --test scripts/test-week10-proxy.mjs

[API 명세](docs/api-spec.md) · [배포 및 운영](docs/deployment.md) · [Postman 컬렉션](docs/postman/UMC-week08.postman_collection.json)
