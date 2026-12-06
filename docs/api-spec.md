# 영화 평점 서비스 API 명세

기본 주소: `http://localhost:8080`. 영화 목록·검색·상세는 FE가 TMDB에 직접 요청한다.

## 현재 계약: 8주차 즐겨찾기·영화 기록

7주차 인증·인가 API와 아래 조회 계약을 유지하면서 다음 API를 추가했다. 모두 Bearer 토큰이 필요하며 memberId는 토큰으로 식별한다.

| 기능 | Method / URL | 요청 | 성공 |
| --- | --- | --- | --- |
| 즐겨찾기 등록 | POST `/favorites` | movieId(양의 정수) | 201 / COMMON201, result: favoriteId·movieId·createdAt |
| 내 즐겨찾기 목록 | GET `/favorites` | Bearer 토큰 | 200 / COMMON200, result: 최신 등록순 배열 |
| 즐겨찾기 여부 | GET `/favorites/{movieId}` | 양의 movieId | 200 / COMMON200, result: isFavorite |
| 즐겨찾기 해제 | DELETE `/favorites/{movieId}` | 양의 movieId | 200 / COMMON200, result:null |
| 영화 기록 저장 | POST `/movie-records` | movieId·score·comment(선택)·addToFavorites(boolean 필수) | 201 / COMMON201, result: rating·favorite |

즐겨찾기하지 않은 영화의 여부는 200·false, 빈 목록은 200·[]다. 없는 관계 삭제는 404 FAVORITE404_1, 중복 등록은 409 FAVORITE409_1이다. 영화 기록의 addToFavorites가 true이면 평점과 즐겨찾기를 같은 트랜잭션에서 저장하고, false이면 평점만 저장하며 favorite는 null이다. 기존 평점은 409 RATING409_1, 기존 즐겨찾기는 true일 때 409 FAVORITE409_1로 거절한다. score는 1~5 정수, comment는 최대 500자다.

내 정보 조회·수정의 result에 `memberId`를 추가했다. FE는 이 값으로 공개 회원별 평점 조회를 연결하며 쓰기 요청의 권한은 서버가 토큰으로 판단한다. 비밀번호는 응답에 포함하지 않는다. 이름이 지정된 평점·즐겨찾기 UNIQUE 제약 위반도 각각 RATING409_1·FAVORITE409_1로 변환한다.

## 유지되는 7주차 인증·인가 계약

공통 성공 응답은 `isSuccess/code/message/result`다. 아래 회원·평점 응답에서 password는 제외한다.

| 기능 | Method / URL | 요청 | 성공 |
| --- | --- | --- | --- |
| 로그인 | POST `/auth/login` | email, password | 200 / COMMON200, result: nickname·accessToken |
| 내 정보 | GET `/members/me` | Bearer 토큰 | 200 / COMMON200, result: memberId·email·nickname·createdAt |
| 내 정보 수정 | PATCH `/members/me` | Bearer 토큰, nickname(2~12자) | 200 / COMMON200, 변경된 내 정보 |
| 평점 등록 | POST `/ratings` | Bearer 토큰, movieId·score·comment(선택) | 201 / COMMON201, result: RatingResponse |
| 평점 수정 | PATCH `/ratings/{ratingId}` | Bearer 토큰, score·comment(선택) | 200 / COMMON200, result: RatingResponse |
| 평점 삭제 | DELETE `/ratings/{ratingId}` | Bearer 토큰 | 200 / COMMON200, result:null |

평점 쓰기는 memberId를 경로·바디에서 읽지 않는다. 인터셉터가 검증한 JWT의 sub를 요청 속성으로 전달한다. 이전 `/members/{memberId}/ratings` 쓰기 매핑은 제거했으며 공개 GET만 유지한다. 회원가입과 이메일·닉네임 중복 확인도 계속 공개다.

| 실패 | HTTP / code |
| --- | --- |
| 없는 이메일 또는 잘못된 비밀번호 | 401 / AUTH401_1 (동일한 메시지) |
| Bearer 헤더 누락 | 401 / AUTH401_2 |
| 변조·형식 오류 토큰 | 401 / AUTH401_3 |
| 만료 토큰 | 401 / AUTH401_4 |
| 없는 회원 | 404 / MEMBER404_1 |
| 닉네임 변경 시 타인 닉네임 중복 | 409 / MEMBER409_1 |
| 없는 평점 | 404 / RATING404_1 |
| 타인 평점 수정·삭제 | 403 / RATING403_1 |
| 같은 회원·영화의 중복 평점 | 409 / RATING409_1 |

입력 검증·잘못된 JSON은 기존 COMMON400, 회원가입 중복·DB 제약 위반은 기존 COMMON409를 유지한다. JWT는 서명·만료를 검사하고 60초 clock skew를 적용한다. CORS는 기존 두 로컬 origin과 Authorization 헤더를 허용한다. 아래 6주차 명세는 이전 계약 기록이며 현재 쓰기 요청에는 적용하지 않는다.

## 5주차 조회 API

| 기능 | Method / URL | 요청 | 성공 응답 |
| --- | --- | --- | --- |
| 닉네임 중복 확인 | GET `/members/nickname/{nickname}` | Path: nickname(string) | 200, `{ "available": boolean }` |
| 이메일 중복 확인 | GET `/members/email/{email}` | Path: email(string) | 200, `{ "available": boolean }` |
| 회원별 평점 최신순 조회 | GET `/members/{memberId}/ratings` | Path: memberId(integer) | 200, RatingResponse 배열. 없는 회원은 404 |

RatingResponse: `ratingId: number`, `movieId: number`, `score: number`, `comment: string|null`, `createdAt: string`, `updatedAt: string`.

`available: true`는 해당 값으로 등록한 회원이 없어 사용할 수 있다는 뜻이다. 평점은 createdAt 내림차순, 같은 시각이면 ratingId 내림차순이다.

## ERD

```mermaid
erDiagram
    MEMBER ||--o{ RATING : writes
    MEMBER ||--o{ FAVORITE : saves
    MEMBER {
        bigint member_id PK
        varchar email UK
        varchar password
        varchar nickname UK
        datetime created_at
        datetime updated_at
    }
    RATING {
        bigint rating_id PK
        bigint member_id FK
        bigint movie_id
        tinyint score
        text comment
        datetime created_at
        datetime updated_at
    }
    FAVORITE {
        bigint favorite_id PK
        bigint member_id FK
        bigint movie_id
        datetime created_at
        datetime updated_at
    }
```

- Rating·Favorite 각각 `(member_id, movie_id)` 복합 UNIQUE.
- movie_id는 TMDB 식별자이며 자체 movie 테이블을 참조하는 FK가 아니다.
- Favorite 엔티티·API는 8주차에 연결했다.
- 스키마: `BE/movie/sql/schema.sql`, 반복 실행 가능한 추가용 시드: `BE/movie/sql/seed.sql`.
- CORS 허용 origin: `http://localhost:5173`, `http://127.0.0.1:5173`.

## 6주차 쓰기 API

| 기능 | Method / URL | Body | 성공 |
| --- | --- | --- | --- |
| 회원가입 | POST `/members` | email(string), password(string), nickname(string) | 201, ApiResponse<MemberResponse> |
| 평점 등록 | POST `/members/{memberId}/ratings` | movieId(양의 정수), score(1~5 정수), comment(선택 문자열) | 201, ApiResponse<number>, result는 ratingId |
| 평점 수정 | PATCH `/members/{memberId}/ratings/{ratingId}` | score(1~5 정수), comment(선택 문자열) | 200, ApiResponse<null> |
| 평점 삭제 | DELETE `/members/{memberId}/ratings/{ratingId}` | 없음 | 204, 응답 본문 없음 |

회원가입 검증: 비어 있지 않은 이메일(최대 254자), 닉네임 2~12자, 비밀번호 대문자·소문자·숫자·특수문자(!@#$%^&*)를 포함한 8자 이상. bcrypt 제한에 맞춰 비밀번호는 UTF-8 기준 최대 72바이트다. 서버는 bcrypt 해시만 저장하고 MemberResponse에는 memberId·email·nickname만 담는다.

평점 검증: score는 소수점을 허용하지 않으며 1~5 정수다. comment는 최대 500자다. 한 회원은 한 영화에 한 평점만 등록할 수 있다. 수정 시 score는 필수이며 comment를 생략하면 null로 바뀐다.

로그인 전인 6주차의 계약에 따라 요청 회원 ID는 Path에서 받는다. 로그인 토큰을 통한 회원 식별은 이후 주차 범위다.

### 공통 응답

```json
{
  "isSuccess": true,
  "code": "COMMON201",
  "message": "회원가입에 성공했습니다.",
  "result": { "memberId": 3, "email": "example@example.com", "nickname": "예시회원" }
}
```

위 JSON은 구조 설명용 예시다. 실행 중인 서버의 Swagger UI에서 실제 요청과 응답을 확인할 수 있다.

| 실패 | HTTP / code | result |
| --- | --- | --- |
| 입력 검증, 잘못된 JSON·자료형 | 400 / COMMON400 | null |
| 다른 회원의 평점 수정·삭제 | 403 / COMMON403 | null |
| 없는 회원·평점 | 404 / COMMON404 | null |
| 이메일·닉네임·회원/영화 평점 중복 | 409 / COMMON409 | null |

6주차 쓰기 API의 성공·오류는 `isSuccess`, `code`, `message`, `result`를 사용한다. 5주차 GET의 plain DTO·배열 계약은 유지한다. DELETE 204는 HTTP 계약에 따라 JSON 본문이 없는 예외다.
