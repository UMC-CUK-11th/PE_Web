package com.umc.movie.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.umc.movie.dto.CreateFavoriteRequest;
import com.umc.movie.entity.Favorite;
import com.umc.movie.entity.Member;
import com.umc.movie.repository.FavoriteRepository;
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
class FavoriteApiIntegrationTest {

  @Autowired MockMvc mockMvc;
  @Autowired ObjectMapper objectMapper;
  @Autowired MemberRepository memberRepository;
  @Autowired FavoriteRepository favoriteRepository;
  @Autowired JwtUtil jwtUtil;
  private Long memberId;
  private String token;

  @BeforeEach
  void setUp() {
    Member member = memberRepository.saveAndFlush(Member.builder()
        .email("favorite@example.com").password("hash").nickname("favoriteUser").build());
    memberId = member.getMemberId();
    token = jwtUtil.createAccessToken(memberId, member.getEmail());
  }

  @Test
  void createsFavoriteAndReturnsConflictForDuplicate() throws Exception {
    String body = objectMapper.writeValueAsString(new CreateFavoriteRequest(969681L));
    mockMvc.perform(post("/favorites").header("Authorization", "Bearer " + token)
            .contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isCreated()).andExpect(jsonPath("$.result.movieId").value(969681));
    mockMvc.perform(post("/favorites").header("Authorization", "Bearer " + token)
            .contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("FAVORITE409_1"));
  }

  @Test
  void listsMyFavorites() throws Exception {
    favoriteRepository.saveAndFlush(new Favorite(memberRepository.findById(memberId).orElseThrow(), 969681L));
    mockMvc.perform(get("/favorites").header("Authorization", "Bearer " + token))
        .andExpect(status().isOk()).andExpect(jsonPath("$.result[0].movieId").value(969681));
  }

  @Test
  void returnsFavoriteAndNonFavoriteStatus() throws Exception {
    favoriteRepository.saveAndFlush(new Favorite(memberRepository.findById(memberId).orElseThrow(), 969681L));
    mockMvc.perform(get("/favorites/969681").header("Authorization", "Bearer " + token))
        .andExpect(status().isOk()).andExpect(jsonPath("$.result.isFavorite").value(true));
    mockMvc.perform(get("/favorites/123").header("Authorization", "Bearer " + token))
        .andExpect(status().isOk()).andExpect(jsonPath("$.result.isFavorite").value(false));
  }

  @Test
  void deletesFavoriteAndReturnsNotFoundWhenMissing() throws Exception {
    favoriteRepository.saveAndFlush(new Favorite(memberRepository.findById(memberId).orElseThrow(), 969681L));
    mockMvc.perform(delete("/favorites/969681").header("Authorization", "Bearer " + token))
        .andExpect(status().isOk()).andExpect(jsonPath("$.result").doesNotExist());
    mockMvc.perform(delete("/favorites/969681").header("Authorization", "Bearer " + token))
        .andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("FAVORITE404_1"));
  }
}
