package com.umc.movie.service;

import com.umc.movie.dto.CreateRatingRequest;
import com.umc.movie.dto.UpdateRatingRequest;
import com.umc.movie.entity.Member;
import com.umc.movie.entity.Rating;
import com.umc.movie.exception.ApiException;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.repository.RatingRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import java.util.Optional;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RatingServiceTest {
    @Mock MemberRepository members;
    @Mock RatingRepository ratings;
    @InjectMocks RatingService service;

    @Test
    @DisplayName("같은 영화에 평점을 중복 등록하면 409 RATING409_1이고 저장하지 않는다")
    void duplicateRatingThrowsRating409WithoutSaving() {
        // given
        given(members.findById(1L)).willReturn(Optional.of(new Member("unit@example.com", "unused", "테스트")));
        given(ratings.existsByMember_MemberIdAndMovieId(1L, 550L)).willReturn(true);
        // when / then
        assertThatThrownBy(() -> service.create(1L, new CreateRatingRequest(550L, 5, "최고")))
                .isInstanceOfSatisfying(ApiException.class, error -> {
                    assertThat(error.getCode()).isEqualTo("RATING409_1");
                    assertThat(error.getStatus().value()).isEqualTo(409);
                });
        verify(ratings, never()).saveAndFlush(any());
    }

    @Test
    @DisplayName("남의 평점을 수정하면 403 RATING403_1이고 평점 내용은 바뀌지 않는다")
    void updatingAnotherMembersRatingThrowsRating403() {
        // given
        Member owner = new Member("owner@example.com", "unused", "작성자");
        ReflectionTestUtils.setField(owner, "memberId", 2L);
        Rating rating = new Rating(owner, 550L, 5, "원본");
        given(ratings.findById(10L)).willReturn(Optional.of(rating));
        // when / then
        assertThatThrownBy(() -> service.update(1L, 10L, new UpdateRatingRequest(1, "변경")))
                .isInstanceOfSatisfying(ApiException.class, error -> {
                    assertThat(error.getCode()).isEqualTo("RATING403_1");
                    assertThat(error.getStatus().value()).isEqualTo(403);
                });
        assertThat(rating.getScore()).isEqualTo(5);
        assertThat(rating.getComment()).isEqualTo("원본");
        verify(ratings, never()).saveAndFlush(any());
    }
}
