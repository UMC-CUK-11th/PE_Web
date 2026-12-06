package com.umc.movie.dto;

import jakarta.validation.constraints.*;

public record CreateMovieRecordRequest(
        @NotNull(message = "영화 ID는 필수입니다.")
        @Positive(message = "영화 ID는 양수여야 합니다.") @io.swagger.v3.oas.annotations.media.Schema(description = "양수인 TMDB 영화 ID", example = "550") Long movieId,
        @NotNull(message = "별점은 필수입니다.")
        @Min(value = 1, message = "별점은 1점 이상이어야 합니다.")
        @Max(value = 5, message = "별점은 5점 이하여야 합니다.") @io.swagger.v3.oas.annotations.media.Schema(description = "1~5 사이의 정수 평점", example = "5") Integer score,
        @Size(max = 500, message = "후기는 500자 이하여야 합니다.") @io.swagger.v3.oas.annotations.media.Schema(description = "500자 이하의 후기", example = "다시 보고 싶은 영화") String comment,
        @NotNull(message = "즐겨찾기 추가 여부는 필수입니다.") @io.swagger.v3.oas.annotations.media.Schema(description = "즐겨찾기도 함께 저장할지 여부", example = "true") Boolean addToFavorites
) {}
