# 배포 및 운영

| 구성 | 설정 |
| --- | --- |
| 프런트엔드 | Vercel Hobby, Next.js, Node.js 24 |
| API | EC2 t3.micro, Amazon Linux 2023, Java 21 |
| DB | RDS MySQL 8.4.13, db.t4g.micro, Single-AZ |
| AWS 리전 | ap-southeast-2 |

웹은 https://umcine-week10.vercel.app, API는 http://3.104.121.153:8080 이다.

## 프런트엔드

FE/umcine-next에서 Vercel CLI로 배포한다. 이 폴더가 업로드 루트이므로 프로젝트의 Root Directory는 기본값을 사용한다.

```powershell
cd FE/umcine-next
vercel deploy --prod
```

Install Command는 pnpm install --frozen-lockfile, Build Command는 pnpm build다. Production 환경변수를 설정한 뒤 배포한다.

| 환경변수 | 값 |
| --- | --- |
| BACKEND_API_BASE_URL | http://3.104.121.153:8080 |
| TMDB_API_BASE_URL | https://api.themoviedb.org/3 |
| TMDB_ACCESS_TOKEN | TMDB Read Access Token |
| ENABLE_EXPERIMENTAL_COREPACK | 1 |

브라우저는 동일 출처의 /api/backend로 요청한다. Next.js가 API에 요청을 전달하며 인증 응답은 캐시하지 않는다.

## 백엔드

```powershell
cd BE/movie
.\gradlew.bat build
```

실행용 JAR는 build/libs/umc-movie-0.0.1-SNAPSHOT.jar다. EC2의 /opt/umcine/movie-app.jar에 배치한다.

- 서비스 설정: BE/movie/deploy/umcine.service
- 환경변수 예시: BE/movie/.env.production.example
- 실제 환경변수 파일: EC2의 /etc/umcine/umcine.env, 권한 600
- 운영 프로필: prod, 스키마 validate, SQL 자동 초기화 never

RDS 스키마는 EC2에서 sql/schema.sql로 준비한다. 앱 DB 계정에는 필요한 DML 권한만 부여한다. deploy/install-rds-truststore.sh로 인증서를 설치하고 JDBC의 sslMode=VERIFY_IDENTITY와 truststore 경로를 설정한다.

```bash
sudo systemctl enable --now umcine
sudo systemctl restart umcine
sudo systemctl status umcine --no-pager
sudo journalctl -u umcine -n 50 --no-pager
```

EC2와 RDS는 같은 VPC를 사용한다. RDS는 비공개이며 3306은 EC2 보안 그룹에서만 허용한다. SSH 22는 관리자의 IP만 허용하고 API는 8080을 사용한다. CORS_ORIGINS에는 프런트엔드의 정확한 Origin을 설정한다.

## 점검 및 정리

배포 후 회원가입, 로그인, 토큰 인증 조회, 즐겨찾기·평점 등록을 확인한다. SSH 연결 종료 후 API 응답과 서비스 재시작 후 데이터 유지도 확인한다. EC2 공인 IP가 바뀌면 Vercel의 API 주소를 갱신하고 재배포한다.

실습용 리소스를 유지하는 동안 AWS 사용량과 크레딧을 확인한다. 사용을 마치면 필요한 데이터를 보관하고 EC2·EBS·RDS와 남은 스냅샷·백업·로그·키 페어·보안 그룹을 정리한다.
