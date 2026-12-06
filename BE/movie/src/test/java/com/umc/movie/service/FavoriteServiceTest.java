package com.umc.movie.service;

import com.umc.movie.dto.CreateFavoriteRequest;
import com.umc.movie.entity.Favorite;
import com.umc.movie.entity.Member;
import com.umc.movie.exception.ApiException;
import com.umc.movie.repository.FavoriteRepository;
import com.umc.movie.repository.MemberRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Optional;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FavoriteServiceTest {
    @Mock FavoriteRepository favorites;
    @Mock MemberRepository members;
    @InjectMocks FavoriteService service;

    @Test
    @DisplayName("즐겨찾기하지 않은 영화는 저장하고 영화 ID를 반환한다")
    void createFavoriteWhenNotDuplicated() {
        // given
        Member member = new Member("unit@example.com", "unused", "단위테스트");
        given(members.findById(1L)).willReturn(Optional.of(member));
        given(favorites.existsByMember_MemberIdAndMovieId(1L, 550L)).willReturn(false);
        given(favorites.saveAndFlush(any(Favorite.class))).willAnswer(call -> call.getArgument(0));
        // when
        var response = service.create(1L, new CreateFavoriteRequest(550L));
        // then
        assertThat(response.movieId()).isEqualTo(550L);
        verify(favorites).saveAndFlush(any(Favorite.class));
    }

    @Test
    @DisplayName("즐겨찾기 중복 등록은 FAVORITE409_1로 거절하고 저장하지 않는다")
    void duplicateFavoriteThrowsConflictWithoutSaving() {
        // given
        given(members.findById(1L)).willReturn(Optional.of(new Member("unit@example.com", "unused", "테스트")));
        given(favorites.existsByMember_MemberIdAndMovieId(1L, 550L)).willReturn(true);
        // when / then
        assertThatThrownBy(() -> service.create(1L, new CreateFavoriteRequest(550L)))
                .isInstanceOfSatisfying(ApiException.class, error -> {
                    assertThat(error.getCode()).isEqualTo("FAVORITE409_1");
                    assertThat(error.getStatus().value()).isEqualTo(409);
                });
        verify(favorites, never()).saveAndFlush(any());
    }
}
