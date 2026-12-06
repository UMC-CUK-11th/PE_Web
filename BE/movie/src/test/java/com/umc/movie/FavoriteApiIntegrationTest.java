package com.umc.movie;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.umc.movie.dto.CreateMovieRecordRequest;
import com.umc.movie.entity.Favorite;
import com.umc.movie.entity.Member;
import com.umc.movie.repository.FavoriteRepository;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.repository.RatingRepository;
import com.umc.movie.service.MovieRecordService;
import com.umc.movie.util.JwtUtil;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.web.servlet.MockMvc;
import java.util.Map;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:favorite-test;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa", "spring.datasource.password=",
        "spring.datasource.driver-class-name=org.h2.Driver", "spring.jpa.hibernate.ddl-auto=create-drop",
        "jwt.secret=integration-test-key-only-0123456789-abcdef", "jwt.access-expiration=3600",
        "debug=false", "logging.level.root=WARN"
})
@AutoConfigureMockMvc
// 바깥 테스트 트랜잭션을 사용하지 않아 서비스의 실제 commit/rollback 이후 DB를 검사한다.
class FavoriteApiIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired MemberRepository members;
    @Autowired RatingRepository ratings;
    @MockitoSpyBean FavoriteRepository favorites;
    @Autowired MovieRecordService records;
    @Autowired JwtUtil jwt;

    Member member(String name) { return members.saveAndFlush(new Member(name + "@example.com", "unused-test-hash", name)); }
    String bearer(Member member) { return "Bearer " + jwt.createAccessToken(member.getMemberId(), member.getEmail()); }
    String body(Object value) throws Exception { return json.writeValueAsString(value); }

    @AfterEach
    void clean() {
        reset(favorites);
        favorites.deleteAllInBatch();
        ratings.deleteAllInBatch();
        members.deleteAllInBatch();
    }

    @Test
    void favoriteLifecycleUsesTokenAndKeepsMembersIsolated() throws Exception {
        Member a = member("favoriteA"), b = member("favoriteB");
        mvc.perform(get("/favorites/550").header("Authorization", bearer(a)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.result.isFavorite").value(false));
        mvc.perform(post("/favorites").header("Authorization", bearer(a)).contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("movieId", 550, "memberId", b.getMemberId()))))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.code").value("COMMON201"))
                .andExpect(jsonPath("$.result.favoriteId").isNumber()).andExpect(jsonPath("$.result.createdAt").isNotEmpty());
        mvc.perform(get("/favorites/550").header("Authorization", bearer(a))).andExpect(jsonPath("$.result.isFavorite").value(true));
        mvc.perform(get("/favorites").header("Authorization", bearer(b))).andExpect(jsonPath("$.result").isEmpty());
        mvc.perform(delete("/favorites/550").header("Authorization", bearer(b)))
                .andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("FAVORITE404_1"));
        mvc.perform(delete("/favorites/550").header("Authorization", bearer(a)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.code").value("COMMON200")).andExpect(jsonPath("$.result").isEmpty());
        mvc.perform(get("/favorites/550").header("Authorization", bearer(a))).andExpect(jsonPath("$.result.isFavorite").value(false));
        mvc.perform(get("/favorites").header("Authorization", bearer(a))).andExpect(jsonPath("$.result").isEmpty());
    }

    @Test
    void duplicateAndNewestFirstAndSameMovieForDifferentMembers() throws Exception {
        Member a = member("orderA"), b = member("orderB");
        for (long movieId : new long[]{550, 155}) {
            mvc.perform(post("/favorites").header("Authorization", bearer(a)).contentType(MediaType.APPLICATION_JSON)
                    .content(body(Map.of("movieId", movieId)))).andExpect(status().isCreated());
        }
        mvc.perform(get("/favorites").header("Authorization", bearer(a)))
                .andExpect(jsonPath("$.result[0].movieId").value(155)).andExpect(jsonPath("$.result[1].movieId").value(550));
        mvc.perform(post("/favorites").header("Authorization", bearer(a)).contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("movieId", 550))))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("FAVORITE409_1"));
        mvc.perform(post("/favorites").header("Authorization", bearer(b)).contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("movieId", 550)))).andExpect(status().isCreated());
    }

    @Test
    void everyNewEndpointRequiresAuthentication() throws Exception {
        mvc.perform(get("/favorites")).andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("AUTH401_2"));
        mvc.perform(get("/favorites/550")).andExpect(status().isUnauthorized());
        mvc.perform(delete("/favorites/550")).andExpect(status().isUnauthorized());
        mvc.perform(post("/favorites").contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550}")).andExpect(status().isUnauthorized());
        mvc.perform(post("/movie-records").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("AUTH401_2"));
    }

    @Test
    void invalidIdsAndMovieRecordInputsReturnCommon400() throws Exception {
        String auth = bearer(member("validation"));
        for (String invalid : new String[]{"{}", "{\"movieId\":0}", "{\"movieId\":1.5}"}) {
            mvc.perform(post("/favorites").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON).content(invalid))
                    .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("COMMON400"));
        }
        mvc.perform(get("/favorites/0").header("Authorization", auth)).andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("COMMON400"));
        for (String invalid : new String[]{"{\"movieId\":550,\"score\":5}", "{\"movieId\":550,\"score\":6,\"addToFavorites\":true}",
                "{\"movieId\":550,\"score\":2.5,\"addToFavorites\":false}"}) {
            mvc.perform(post("/movie-records").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON).content(invalid))
                    .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("COMMON400"));
        }
        assertThat(ratings.count()).isZero();
        assertThat(favorites.count()).isZero();
    }

    @Test
    void movieRecordsCommitBothOrOnlyRatingAsRequested() throws Exception {
        Member owner = member("recordOwner");
        mvc.perform(post("/movie-records").header("Authorization", bearer(owner)).contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("movieId", 550, "score", 5, "comment", "함께 저장", "addToFavorites", true))))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.result.rating.movieId").value(550))
                .andExpect(jsonPath("$.result.favorite.movieId").value(550));
        mvc.perform(post("/movie-records").header("Authorization", bearer(owner)).contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("movieId", 155, "score", 4, "addToFavorites", false))))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.result.favorite").isEmpty());
        assertThat(ratings.count()).isEqualTo(2);
        assertThat(favorites.count()).isEqualTo(1);
    }

    @Test
    void recordConflictsLeaveNoPartialData() throws Exception {
        Member owner = member("recordConflict");
        String auth = bearer(owner);
        mvc.perform(post("/favorites").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550}"))
                .andExpect(status().isCreated());
        mvc.perform(post("/movie-records").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("movieId", 550, "score", 5, "addToFavorites", true))))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("FAVORITE409_1"));
        assertThat(ratings.existsByMember_MemberIdAndMovieId(owner.getMemberId(), 550L)).isFalse();
        mvc.perform(post("/movie-records").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                .content(body(Map.of("movieId", 155, "score", 5, "addToFavorites", false)))).andExpect(status().isCreated());
        mvc.perform(post("/movie-records").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                        .content(body(Map.of("movieId", 155, "score", 5, "addToFavorites", true))))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("RATING409_1"));
        assertThat(favorites.existsByMember_MemberIdAndMovieId(owner.getMemberId(), 155L)).isFalse();
    }

    @Test
    void failureDuringSecondSaveRollsBackAlreadyFlushedRating() {
        Member owner = member("rollbackOwner");
        doThrow(new DataIntegrityViolationException("forced second-save failure for rollback verification"))
                .when(favorites).saveAndFlush(any(Favorite.class));
        assertThatThrownBy(() -> records.create(owner.getMemberId(), new CreateMovieRecordRequest(550L, 5, "rollback", true)))
                .isInstanceOf(DataIntegrityViolationException.class);
        assertThat(ratings.existsByMember_MemberIdAndMovieId(owner.getMemberId(), 550L)).isFalse();
        assertThat(favorites.count()).isZero();
    }

    @Test
    void databaseUniqueStillRejectsDuplicateWhenPrecheckMissesIt() throws Exception {
        Member owner = member("uniqueOwner");
        favorites.saveAndFlush(new Favorite(owner, 550L));
        // 두 요청이 사전 검사를 함께 통과한 상황을 재현한다. 실제 DB 제약이 중복을 막는다.
        doReturn(false).when(favorites).existsByMember_MemberIdAndMovieId(owner.getMemberId(), 550L);
        mvc.perform(post("/favorites").header("Authorization", bearer(owner)).contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550}"))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("FAVORITE409_1"));
        assertThat(favorites.count()).isEqualTo(1);
    }
}
