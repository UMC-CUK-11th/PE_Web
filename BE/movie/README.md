# 영화 평점 서비스 백엔드

Java 21·Spring Boot 3.5.0·JPA·MySQL을 사용하는 영화 평점 서버입니다.

## 실행

MySQL에 `umc_movie` 데이터베이스를 만들고, `src/main/resources/db/schema.sql`과 `seed.sql`을 순서대로 실행합니다. 시드는 빈 학습 DB에 한 번만 실행합니다.

`.env.example`을 `.env.local`로 복사하고 본인의 DB 접속 정보를 입력한 뒤 이 폴더에서 실행합니다.

7주차 인증 기능에는 `JWT_SECRET`(32바이트 이상의 비밀키)과 `JWT_ACCESS_EXPIRATION=3600`(초)이 필요합니다. 실제 비밀키는 `.env.local`에만 작성합니다.

```powershell
.\run-local.ps1
```

IntelliJ에서는 MovieApplication을 실행합니다. 작업 경로가 `BE` 또는 `BE/movie`이면 기존 `.env.local`을 자동으로 읽습니다. `BE` 프로젝트에서는 `MovieServer-Gradle` 실행 설정도 사용할 수 있습니다. 기본 포트는 8080입니다.

## 프론트 연결

FE 개발 서버를 실행하고 `http://localhost:3000/members`를 엽니다. CORS는 Next.js 개발 주소인 `http://localhost:3000`과 기존 개발 주소를 허용합니다.

화면에서 닉네임·이메일 중복 확인과 회원별 평점 조회를 사용할 수 있습니다. 시드의 `수현`, `noco@umc.com`은 이미 등록된 값이며, 회원 1은 평점 2개, 회원 3은 빈 목록, 회원 999는 404를 반환합니다.

## 빌드·검증

```powershell
.\gradlew.bat test bootJar
```

실제 서버는 MySQL을 사용하고, 통합 테스트에서만 별도 H2 DB를 사용합니다. `.env.local`은 Git에서 제외됩니다.

회원가입은 `POST /members`, 로그인은 `POST /auth/login`입니다. 새로 가입한 계정으로 로그인한 뒤 응답의 `result.accessToken`을 사용합니다. 이전 시드의 더미 비밀번호로는 로그인할 수 없습니다.

`GET/PATCH /members/me`, `POST /ratings`, `PATCH/DELETE /ratings/{ratingId}`에는 `Authorization: Bearer {accessToken}` 헤더가 필요합니다. 평점 작성자 ID는 요청 대신 토큰에서 가져옵니다.

8주차에는 `POST/GET /favorites`, `GET/DELETE /favorites/{movieId}`, `POST /movie-records`를 추가했습니다. 모두 토큰에서 회원을 식별하며 요청에 `memberId`를 넣지 않습니다. 즐겨찾기 등록 바디는 `{ "movieId": 550 }`입니다.

영화 기록 바디는 `{ "movieId": 155, "score": 5, "comment": "좋아요", "addToFavorites": true }`입니다. `MovieRecordService.create`의 트랜잭션 안에서 평점과 즐겨찾기를 함께 저장하며, `false`이면 평점만 저장합니다. 기존 데이터와 겹치지 않는 영화 ID로 확인합니다.

Swagger UI는 `http://localhost:8080/swagger-ui.html`에서 열 수 있습니다. 인증이 필요한 요청은 Authorize에 로그인 응답의 Access Token을 입력한 뒤 실행합니다.
