package com.umc.movie.controller;

import com.umc.movie.annotation.LoginMember;
import com.umc.movie.dto.ApiResponse;
import com.umc.movie.dto.CreateFavoriteRequest;
import com.umc.movie.dto.FavoriteResponse;
import com.umc.movie.dto.FavoriteStatusResponse;
import com.umc.movie.service.FavoriteService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequestMapping("/favorites")
@RequiredArgsConstructor
public class FavoriteController {

  private final FavoriteService favoriteService;

  @Operation(summary = "즐겨찾기 등록", description = "JWT 인증이 필요합니다.",
      security = @SecurityRequirement(name = "bearerAuth"),
      requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(content = @Content(
          mediaType = "application/json", examples = @ExampleObject(value = "{\"movieId\":969681}"))))
  @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "등록 성공"),
      @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "인증 실패"),
      @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "이미 등록된 즐겨찾기")})
  @PostMapping
  public ResponseEntity<ApiResponse<FavoriteResponse>> create(
      @LoginMember Long memberId,
      @Valid @RequestBody CreateFavoriteRequest request
  ) {
    FavoriteResponse result = favoriteService.create(memberId, request);
    return ResponseEntity.status(201).body(ApiResponse.created("즐겨찾기에 등록했습니다.", result));
  }

  @Operation(summary = "내 즐겨찾기 목록 조회", description = "JWT 인증이 필요합니다.", security = @SecurityRequirement(name = "bearerAuth"))
  @GetMapping
  public ResponseEntity<ApiResponse<List<FavoriteResponse>>> getMyFavorites(
      @LoginMember Long memberId
  ) {
    return ResponseEntity.ok(ApiResponse.ok("즐겨찾기 목록을 조회했습니다.", favoriteService.getMyFavorites(memberId)));
  }

  @Operation(summary = "즐겨찾기 여부 조회", description = "JWT 인증이 필요합니다.", security = @SecurityRequirement(name = "bearerAuth"))
  @GetMapping("/{movieId}")
  public ResponseEntity<ApiResponse<FavoriteStatusResponse>> isFavorite(
      @LoginMember Long memberId,
      @PathVariable Long movieId
  ) {
    return ResponseEntity.ok(ApiResponse.ok("즐겨찾기 여부를 조회했습니다.",
        new FavoriteStatusResponse(favoriteService.isFavorite(memberId, movieId))));
  }

  @Operation(summary = "즐겨찾기 해제", description = "JWT 인증이 필요합니다.", security = @SecurityRequirement(name = "bearerAuth"))
  @DeleteMapping("/{movieId}")
  public ResponseEntity<ApiResponse<Void>> delete(
      @LoginMember Long memberId,
      @PathVariable Long movieId
  ) {
    favoriteService.delete(memberId, movieId);
    return ResponseEntity.ok(ApiResponse.ok("즐겨찾기에서 삭제했습니다.", null));
  }
}
