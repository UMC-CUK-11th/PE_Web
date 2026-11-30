package com.umc.movie.service;

import com.umc.movie.dto.CreateFavoriteRequest;
import com.umc.movie.dto.FavoriteResponse;
import com.umc.movie.entity.Favorite;
import com.umc.movie.entity.Member;
import com.umc.movie.exception.ApiException;
import com.umc.movie.repository.FavoriteRepository;
import com.umc.movie.repository.MemberRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FavoriteService {

  private final FavoriteRepository favoriteRepository;
  private final MemberRepository memberRepository;

  @Transactional
  public FavoriteResponse create(Long memberId, CreateFavoriteRequest request) {
    Member member = findMember(memberId);
    if (favoriteRepository.existsByMember_MemberIdAndMovieId(memberId, request.movieId())) {
      throw favoriteAlreadyExists();
    }
    return FavoriteResponse.from(favoriteRepository.save(new Favorite(member, request.movieId())));
  }

  @Transactional(readOnly = true)
  public List<FavoriteResponse> getMyFavorites(Long memberId) {
    findMember(memberId);
    return favoriteRepository.findByMember_MemberIdOrderByFavoriteIdDesc(memberId)
        .stream().map(FavoriteResponse::from).toList();
  }

  @Transactional(readOnly = true)
  public boolean isFavorite(Long memberId, Long movieId) {
    findMember(memberId);
    return favoriteRepository.existsByMember_MemberIdAndMovieId(memberId, movieId);
  }

  @Transactional
  public void delete(Long memberId, Long movieId) {
    Favorite favorite = favoriteRepository.findByMember_MemberIdAndMovieId(memberId, movieId)
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "FAVORITE404_1",
            "즐겨찾기한 영화를 찾을 수 없습니다."));
    favoriteRepository.delete(favorite);
  }

  Member findMember(Long memberId) {
    return memberRepository.findById(memberId)
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MEMBER404_1",
            "해당 회원을 찾을 수 없습니다."));
  }

  ApiException favoriteAlreadyExists() {
    return new ApiException(HttpStatus.CONFLICT, "FAVORITE409_1",
        "이미 즐겨찾기에 등록된 영화입니다.");
  }
}
