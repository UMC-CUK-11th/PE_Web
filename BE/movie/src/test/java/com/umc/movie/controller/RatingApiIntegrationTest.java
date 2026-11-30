package com.umc.movie.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.umc.movie.dto.CreateRatingRequest;
import com.umc.movie.entity.Member;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.util.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class RatingApiIntegrationTest {

  @Autowired MockMvc mockMvc;
  @Autowired ObjectMapper objectMapper;
  @Autowired MemberRepository memberRepository;
  @Autowired JwtUtil jwtUtil;
  private Long memberId;
  private String token;

  @BeforeEach
  void setUp() {
    Member member = memberRepository.saveAndFlush(Member.builder()
        .email("rating@example.com").password("hash").nickname("ratingUser").build());
    memberId = member.getMemberId();
    token = jwtUtil.createAccessToken(memberId, member.getEmail());
  }

  @Test
  void rejectsRatingCreationWithoutToken() throws Exception {
    String body = objectMapper.writeValueAsString(new CreateRatingRequest(969681L, 5, "좋았어요"));
    mockMvc.perform(post("/ratings").contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void createsRatingWithValidToken() throws Exception {
    String body = objectMapper.writeValueAsString(new CreateRatingRequest(969681L, 5, "좋았어요"));
    mockMvc.perform(post("/ratings").header("Authorization", "Bearer " + token)
            .contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.code").value("COMMON201"))
        .andExpect(jsonPath("$.result.movieId").value(969681));
  }
}
