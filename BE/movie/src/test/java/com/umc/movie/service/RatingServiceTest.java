package com.umc.movie.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.umc.movie.dto.CreateRatingRequest;
import com.umc.movie.dto.UpdateRatingRequest;
import com.umc.movie.entity.Member;
import com.umc.movie.entity.Rating;
import com.umc.movie.exception.ApiException;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.repository.RatingRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class RatingServiceTest {

  @Mock RatingRepository ratingRepository;
  @Mock MemberRepository memberRepository;
  @InjectMocks RatingService ratingService;

  @Test
  void rejectsDuplicateRatingWithRating4091() {
    Member member = Member.builder().email("test@example.com").password("hash").nickname("tester").build();
    when(memberRepository.findById(1L)).thenReturn(Optional.of(member));
    when(ratingRepository.existsByMember_MemberIdAndMovieId(1L, 969681L)).thenReturn(true);

    ApiException exception = assertThrows(ApiException.class,
        () -> ratingService.create(1L, new CreateRatingRequest(969681L, 5, "좋았어요")));
    assertEquals("RATING409_1", exception.getCode());
  }

  @Test
  void rejectsUpdatingAnotherMembersRatingWithRating4031() {
    Member owner = Member.builder().email("owner@example.com").password("hash").nickname("owner").build();
    ReflectionTestUtils.setField(owner, "memberId", 1L);
    Rating rating = Rating.builder().member(owner).movieId(969681L).score(5).comment("좋았어요").build();
    when(ratingRepository.findById(5L)).thenReturn(Optional.of(rating));

    ApiException exception = assertThrows(ApiException.class,
        () -> ratingService.update(2L, 5L, new UpdateRatingRequest(4, "수정")));
    assertEquals("RATING403_1", exception.getCode());
  }
}
