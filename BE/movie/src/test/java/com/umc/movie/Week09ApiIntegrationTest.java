package com.umc.movie;

import com.umc.movie.entity.Member;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.util.JwtUtil;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:week09-test;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa", "spring.datasource.password=",
        "spring.datasource.driver-class-name=org.h2.Driver", "spring.jpa.hibernate.ddl-auto=create-drop",
        "jwt.secret=integration-test-key-only-0123456789-abcdef", "jwt.access-expiration=3600",
        "debug=false", "logging.level.root=WARN"
})
@AutoConfigureMockMvc
@Transactional
class Week09ApiIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired MemberRepository members;
    @Autowired JwtUtil jwt;

    String bearer() {
        Member member = members.saveAndFlush(new Member("week09@example.com", "unused-test-hash", "9주차테스트"));
        return "Bearer " + jwt.createAccessToken(member.getMemberId(), member.getEmail());
    }

    @Test
    @DisplayName("토큰 없이 즐겨찾기 등록을 요청하면 401 AUTH401_2이다")
    void favoriteWithoutTokenReturns401() throws Exception {
        mvc.perform(post("/favorites").contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550}"))
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("AUTH401_2"));
    }

    @Test
    @DisplayName("토큰으로 즐겨찾기 등록을 요청하면 201 COMMON201과 영화 ID가 반환된다")
    void favoriteWithTokenReturns201() throws Exception {
        mvc.perform(post("/favorites").header("Authorization", bearer())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.code").value("COMMON201"))
                .andExpect(jsonPath("$.result.movieId").value(550));
    }

    @Test
    @DisplayName("같은 즐겨찾기를 다시 등록하면 409 FAVORITE409_1이다")
    void duplicateFavoriteReturns409() throws Exception {
        String auth = bearer();
        mvc.perform(post("/favorites").header("Authorization", auth)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550}"))
                .andExpect(status().isCreated());
        mvc.perform(post("/favorites").header("Authorization", auth)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550}"))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("FAVORITE409_1"));
    }

    @Test
    @DisplayName("영화 ID가 0이면 즐겨찾기 등록은 400 COMMON400이다")
    void invalidFavoriteReturns400() throws Exception {
        mvc.perform(post("/favorites").header("Authorization", bearer())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":0}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("COMMON400"));
    }

    @Test
    @DisplayName("토큰 없이 평점 등록을 요청하면 401 AUTH401_2이다")
    void ratingWithoutTokenReturns401() throws Exception {
        mvc.perform(post("/ratings").contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550,\"score\":5}"))
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("AUTH401_2"));
    }

    @Test
    @DisplayName("토큰으로 평점 등록을 요청하면 201 COMMON201과 저장된 평점이 반환된다")
    void ratingWithTokenReturns201() throws Exception {
        mvc.perform(post("/ratings").header("Authorization", bearer())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550,\"score\":5,\"comment\":\"최고\"}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.code").value("COMMON201"))
                .andExpect(jsonPath("$.result.ratingId").isNumber())
                .andExpect(jsonPath("$.result.movieId").value(550)).andExpect(jsonPath("$.result.score").value(5));
    }

    @Test
    @DisplayName("Swagger는 토큰 없이 열리고 실제 인증 경계와 오류 코드를 문서화한다")
    void openApiDescribesPublicAndProtectedOperations() throws Exception {
        mvc.perform(get("/swagger-ui")).andExpect(status().is3xxRedirection());
        mvc.perform(get("/swagger-ui/index.html")).andExpect(status().isOk());
        mvc.perform(get("/v3/api-docs")).andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("UMCine 영화 서비스 API"))
                .andExpect(jsonPath("$.paths['/ratings'].post.summary").value("평점 등록"))
                .andExpect(jsonPath("$.components.securitySchemes.bearerAuth.scheme").value("bearer"))
                .andExpect(jsonPath("$.paths['/members'].post.security").doesNotExist())
                .andExpect(jsonPath("$.paths['/auth/login'].post.security").doesNotExist())
                .andExpect(jsonPath("$.paths['/members/{memberId}/ratings'].get.security").doesNotExist())
                .andExpect(jsonPath("$.paths['/ratings'].post.security[0].bearerAuth").isArray())
                .andExpect(jsonPath("$.paths['/members/me'].get.security[0].bearerAuth").isArray())
                .andExpect(jsonPath("$.paths['/favorites'].post.responses['409'].content['application/json'].examples.FAVORITE409_1.value.code").value("FAVORITE409_1"))
                .andExpect(jsonPath("$.paths['/ratings/{ratingId}'].patch.responses['403'].content['application/json'].examples.RATING403_1.value.code").value("RATING403_1"));
    }

    @Test
    @DisplayName("Next.js 개발 서버 Origin의 Bearer 요청을 CORS에서 허용한다")
    void corsAllowsNextDevelopmentServer() throws Exception {
        mvc.perform(options("/ratings").header("Origin", "http://127.0.0.1:3000")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "authorization,content-type"))
                .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin", "http://127.0.0.1:3000"));
    }
}
