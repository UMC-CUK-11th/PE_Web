package com.umc.movie;

import com.umc.movie.repository.RatingRepository;
import com.umc.movie.util.JwtUtil;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class RatingIntegrationTest {
    private static final long MOVIE_ID = 27205L;
    private static final String BODY = """
            { "movieId": 27205, "score": 5, "comment": "좋아요" }
            """;

    @Autowired MockMvc mvc;
    @Autowired JwtUtil jwtUtil;
    @Autowired RatingRepository ratingRepository;

    @Test
    void postRatingsWithoutTokenReturns401AndDoesNotSave() throws Exception {
        mvc.perform(post("/ratings").contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("AUTH401_2"));

        assertThat(ratingRepository.existsByMember_MemberIdAndMovieId(1L, MOVIE_ID)).isFalse();
    }

    @Test
    void postRatingsWithValidTokenReturns201AndSavesForTokenOwner() throws Exception {
        String token = jwtUtil.createAccessToken(1L, "noco@umc.com");

        mvc.perform(post("/ratings").header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value("COMMON201"))
                .andExpect(jsonPath("$.result.ratingId").isNumber())
                .andExpect(jsonPath("$.result.movieId").value(MOVIE_ID))
                .andExpect(jsonPath("$.result.score").value(5));

        assertThat(ratingRepository.existsByMember_MemberIdAndMovieId(1L, MOVIE_ID)).isTrue();
    }
}
