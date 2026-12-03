# 10주차 Spring Boot 배포 준비

## 실행 환경

| 환경 | 프로필 | DB | 스키마 정책 |
| --- | --- | --- | --- |
| 개발 | `local` (기본값) | `localhost:3306/umc_movie` | `validate` |
| 테스트 | `test` | 테스트 클래스패스의 인메모리 H2 | `create-drop` |
| 운영 | `prod` | `DB_HOST:DB_PORT/umc_movie` (기본 포트 3306) | `validate`, SQL 자동 초기화 비활성화 |

개발 실행에 필요한 환경변수는 `DB_PASSWORD`, `JWT_SECRET`, `JWT_ACCESS_EXPIRATION`이다. `DB_USER` 기본값은 기존 개발 환경과 같은 `root`다. 운영에서는 전용 DB 사용자와 DB 호스트를 지정한다. JWT 키는 최소 32바이트의 무작위 값으로 준비하고 유효 시간은 초 단위로 입력한다. YAML의 환경변수는 셸이나 서비스 관리 도구에서 전달한다.

운영 프로필의 CORS는 `FRONTEND_ORIGIN`을 읽는다. 개발 프론트도 허용하려면 `https://frontend.example.com,http://localhost:5173`처럼 쉼표로 주소를 구분한다. 기존 `APP_CORS_ALLOWED_ORIGINS` 환경변수로 같은 설정을 덮어쓸 수 있다. Origin은 스킴·호스트·포트까지만 포함한다.

## 빌드

`BE/movie`에서 Windows는 `./gradlew.bat test`와 `./gradlew.bat build`, Linux/macOS는 `./gradlew test`와 `./gradlew build`를 실행한다. 실행 파일은 `build/libs/movie-0.0.1-SNAPSHOT.jar`다. `-plain.jar`는 라이브러리 의존성을 내장하지 않은 산출물이다. 로컬 Swagger 경로는 `/swagger-ui.html`이고, 명세 JSON은 `/v3/api-docs`다.

## EC2·RDS 설정 순서

1. EC2와 MySQL RDS를 같은 리전과 VPC에 둔다. RDS의 공개 접근을 끄고, RDS 보안 그룹에서 TCP 3306의 소스를 EC2 보안 그룹으로 지정한다. EC2 보안 그룹은 SSH 22를 관리자의 IP로, HTTP 실습용 TCP 8080을 실습 참여자 IP 범위로 제한한다. 브라우저 요청의 네트워크 소스는 브라우저를 쓰는 사람의 IP다.
2. EC2에 Java 21과 MySQL 호환 클라이언트를 준비한다. Amazon Linux 2023에서 Corretto는 `sudo dnf install java-21-amazon-corretto-headless`로 설치하고 `java -version`으로 확인한다.
3. 아래 예시의 `scp`로 [week06_schema.sql](../database/week06_schema.sql)과 [week08_favorite.sql](../database/week08_favorite.sql)을 EC2에 올린다. 스키마 관리자 계정으로 EC2에서 RDS에 접속해 두 파일을 순서대로 적용한다. 실제 프로젝트의 DB 이름은 `umc_movie`다. 스크립트의 `CREATE TABLE IF NOT EXISTS`는 이미 있는 테이블을 수정하지 않으므로, 기존 DB를 재사용할 때는 `SHOW CREATE TABLE`과 인덱스를 확인한다.
4. 애플리케이션 DB 계정은 TLS를 요구하도록 구성하고 `umc_movie.*`의 `SELECT, INSERT, UPDATE, DELETE` 권한만 부여한다. 앱의 DB URL은 `sslMode=VERIFY_IDENTITY`로 인증서와 호스트 이름을 검증한다. RDS 콘솔에서 대상 인증 기관을 확인하고 AWS 리전 번들에서 해당 루트 CA를 얻어 JVM 신뢰 저장소에 등록한다. [AWS RDS TLS 인증서](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.SSL.html) · [Connector/J 서버 인증](https://dev.mysql.com/doc/connector-j/en/connector-j-server-authentication.html)
5. 빌드한 JAR을 EC2로 전송하고, 아래처럼 EC2 셸에서 환경변수를 설정해 실행한다. `KEY_FILE`, `EC2_PUBLIC_IP`, `DB_HOST`, Origin은 실제 값으로 준비한다.

```bash
# 로컬에서 실행
scp -i "$KEY_FILE" build/libs/movie-0.0.1-SNAPSHOT.jar "ec2-user@${EC2_PUBLIC_IP}:~/movie-app.jar"
scp -i "$KEY_FILE" database/week06_schema.sql database/week08_favorite.sql "ec2-user@${EC2_PUBLIC_IP}:~/"
```

```bash
# EC2에서 MySQL 8 클라이언트와 RDS 루트 CA로 접속
mysql --ssl-mode=VERIFY_IDENTITY --ssl-ca="$HOME/rds-root-ca.pem" -h "$DB_HOST" -u "$DB_ADMIN" -p < "$HOME/week06_schema.sql"
mysql --ssl-mode=VERIFY_IDENTITY --ssl-ca="$HOME/rds-root-ca.pem" -h "$DB_HOST" -u "$DB_ADMIN" -p < "$HOME/week08_favorite.sql"
```

```sql
-- MySQL 8에서 새 실습용 앱 계정을 생성하는 예시
CREATE USER 'movie_app'@'%' IDENTIFIED BY RANDOM PASSWORD REQUIRE SSL;
GRANT SELECT, INSERT, UPDATE, DELETE ON umc_movie.* TO 'movie_app'@'%';
```

```bash
# EC2에서 한 번 실행하는 실습 예시
keytool -importcert -alias rds-root -file "$HOME/rds-root-ca.pem" \
  -keystore "$HOME/rds-trust.p12" -storetype PKCS12 -storepass changeit

export SPRING_PROFILES_ACTIVE=prod
export DB_HOST='RDS_HOSTNAME'
export DB_USER=movie_app
export JWT_ACCESS_EXPIRATION=3600
export FRONTEND_ORIGIN='https://frontend.example.com'
read -rs -p 'DB password: ' DB_PASSWORD
printf '\n'
read -rs -p 'JWT secret: ' JWT_SECRET
printf '\n'
export DB_PASSWORD JWT_SECRET
nohup java "-Djavax.net.ssl.trustStore=$HOME/rds-trust.p12" -Djavax.net.ssl.trustStorePassword=changeit \
  -jar "$HOME/movie-app.jar" > "$HOME/movie-app.log" 2>&1 < /dev/null &
tail -n 50 "$HOME/movie-app.log"
curl -fsSL http://127.0.0.1:8080/swagger-ui.html -o /dev/null
```

6. 별도 로컬 터미널에서 SSH 세션을 종료한 후 `http://EC2_PUBLIC_IP:8080/swagger-ui.html`과 핵심 API를 재확인한다. 프론트의 API 기본 주소 설정은 `NEXT_PUBLIC_API_BASE_URL`이다. HTTPS로 제공되는 프론트에서 사용할 경우 백엔드도 HTTPS 주소로 제공해야 브라우저가 요청을 허용한다.
