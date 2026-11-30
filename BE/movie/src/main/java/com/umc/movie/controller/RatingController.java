package com.umc.movie.controller;

import com.umc.movie.dto.RatingResponse;
import com.umc.movie.service.RatingService;
import com.umc.movie.dto.ApiResponse;
import com.umc.movie.dto.CreateRatingRequest;
import com.umc.movie.dto.UpdateRatingRequest;
import com.umc.movie.annotation.LoginMember;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequiredArgsConstructor
public class RatingController {

  private final RatingService ratingService;

  @Operation(summary = "회원별 평점 조회", description = "공개 API이며 JWT 인증이 필요하지 않습니다.")
  @GetMapping("/members/{memberId}/ratings")
  public List<RatingResponse> getMemberRatings(
      @PathVariable Long memberId
  ) {
    return ratingService.getRatingsByMember(memberId);
  }

  @Operation(summary = "평점 등록", description = "JWT 인증이 필요합니다.", security = @SecurityRequirement(name = "bearerAuth"))
  @PostMapping("/ratings")
  public ResponseEntity<ApiResponse<RatingResponse>> create(
      @LoginMember Long memberId,
      @Valid @RequestBody CreateRatingRequest request
  ) {
    RatingResponse rating = ratingService.create(memberId, request);
    return ResponseEntity.status(201)
        .body(ApiResponse.created("평점을 등록했습니다.", rating));
  }

  @Operation(summary = "평점 수정", description = "JWT 인증이 필요합니다.", security = @SecurityRequirement(name = "bearerAuth"))
  @PatchMapping("/ratings/{ratingId}")
  public ResponseEntity<ApiResponse<RatingResponse>> update(
      @LoginMember Long memberId,
      @PathVariable Long ratingId,
      @Valid @RequestBody UpdateRatingRequest request
  ) {
    RatingResponse rating = ratingService.update(memberId, ratingId, request);
    return ResponseEntity.ok(
        ApiResponse.ok("평점을 수정했습니다.", rating)
    );
  }

  @Operation(summary = "평점 삭제", description = "JWT 인증이 필요합니다.", security = @SecurityRequirement(name = "bearerAuth"))
  @DeleteMapping("/ratings/{ratingId}")
  public ResponseEntity<ApiResponse<Void>> delete(
      @LoginMember Long memberId,
      @PathVariable Long ratingId
  ) {
    ratingService.delete(memberId, ratingId);
    return ResponseEntity.ok(ApiResponse.ok("평점을 삭제했습니다.", null));
  }
}
