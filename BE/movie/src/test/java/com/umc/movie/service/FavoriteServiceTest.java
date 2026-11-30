package com.umc.movie.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.umc.movie.dto.CreateFavoriteRequest;
import com.umc.movie.entity.Favorite;
import com.umc.movie.entity.Member;
import com.umc.movie.exception.ApiException;
import com.umc.movie.repository.FavoriteRepository;
import com.umc.movie.repository.MemberRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class FavoriteServiceTest {

  @Mock FavoriteRepository favoriteRepository;
  @Mock MemberRepository memberRepository;
  @InjectMocks FavoriteService favoriteService;

  @Test
  void createsFavorite() {
    Member member = Member.builder().email("test@example.com").password("hash").nickname("tester").build();
    when(memberRepository.findById(1L)).thenReturn(Optional.of(member));
    when(favoriteRepository.existsByMember_MemberIdAndMovieId(1L, 969681L)).thenReturn(false);
    when(favoriteRepository.save(any(Favorite.class))).thenAnswer(invocation -> invocation.getArgument(0));

    assertEquals(969681L, favoriteService.create(1L, new CreateFavoriteRequest(969681L)).movieId());
    verify(favoriteRepository).save(any(Favorite.class));
  }

  @Test
  void rejectsDuplicateFavoriteWithFavorite4091() {
    Member member = Member.builder().email("test@example.com").password("hash").nickname("tester").build();
    when(memberRepository.findById(1L)).thenReturn(Optional.of(member));
    when(favoriteRepository.existsByMember_MemberIdAndMovieId(1L, 969681L)).thenReturn(true);

    ApiException exception = assertThrows(ApiException.class,
        () -> favoriteService.create(1L, new CreateFavoriteRequest(969681L)));
    assertEquals("FAVORITE409_1", exception.getCode());
  }
}
