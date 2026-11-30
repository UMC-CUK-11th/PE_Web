package com.umc.movie.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CreateFavoriteRequest(
    @NotNull(message = "영화 ID를 입력해주세요.")
    @Min(value = 1, message = "영화 ID는 양수여야 합니다.")
    Long movieId
) {}
