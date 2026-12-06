package com.umc.movie.controller;

import com.umc.movie.dto.*;
import com.umc.movie.interceptor.AuthInterceptor;
import com.umc.movie.service.RatingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@io.swagger.v3.oas.annotations.tags.Tag(name = "평점")
@RestController
@RequiredArgsConstructor
public class RatingController {
    private final RatingService ratingService;
    @io.swagger.v3.oas.annotations.Operation(summary = "유저별 평점 조회", description = "공개 API. 토큰이 필요하지 않습니다.")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "최신순 평점 배열 반환 (공통 응답 wrapper 없음)", useReturnTypeSchema = true),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "COMMON400: 요청 값 검증 실패", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "COMMON400", value = "{\"isSuccess\":false,\"code\":\"COMMON400\",\"message\":\"요청 값 검증 실패\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "MEMBER404_1: 해당 회원 없음", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "MEMBER404_1", value = "{\"isSuccess\":false,\"code\":\"MEMBER404_1\",\"message\":\"해당 회원 없음\",\"result\":null}") }))
    })
    @GetMapping("/members/{memberId}/ratings")
    public List<RatingResponse> getMemberRatings(@PathVariable Long memberId) {
        return ratingService.getRatingsByMember(memberId);
    }
    @io.swagger.v3.oas.annotations.Operation(summary = "평점 등록", description = "Bearer 토큰 필요. 회원 ID는 토큰에서 추출합니다.")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "bearerAuth")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "COMMON201 — 성공", useReturnTypeSchema = true),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "COMMON400: 요청 값 검증 실패", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "COMMON400", value = "{\"isSuccess\":false,\"code\":\"COMMON400\",\"message\":\"요청 값 검증 실패\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "AUTH401_2: 토큰 누락 또는 Bearer 형식 오류 / AUTH401_3: 유효하지 않거나 만료된 토큰", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_2", value = "{\"isSuccess\":false,\"code\":\"AUTH401_2\",\"message\":\"토큰 누락 또는 Bearer 형식 오류\",\"result\":null}"), @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_3", value = "{\"isSuccess\":false,\"code\":\"AUTH401_3\",\"message\":\"유효하지 않거나 만료된 토큰\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "MEMBER404_1: 해당 회원 없음", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "MEMBER404_1", value = "{\"isSuccess\":false,\"code\":\"MEMBER404_1\",\"message\":\"해당 회원 없음\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "RATING409_1: 같은 영화에 평점 중복 등록", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "RATING409_1", value = "{\"isSuccess\":false,\"code\":\"RATING409_1\",\"message\":\"같은 영화에 평점 중복 등록\",\"result\":null}") }))
    })
    @PostMapping("/ratings")
    public ResponseEntity<ApiResponse<RatingResponse>> create(@io.swagger.v3.oas.annotations.Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
                                                            @Valid @RequestBody CreateRatingRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created("평점 등록에 성공했습니다.", ratingService.create(memberId, request)));
    }
    @io.swagger.v3.oas.annotations.Operation(summary = "평점 수정", description = "Bearer 토큰 필요. 회원 ID는 토큰에서 추출합니다.")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "bearerAuth")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "COMMON200 — 성공", useReturnTypeSchema = true),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "COMMON400: 요청 값 검증 실패", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "COMMON400", value = "{\"isSuccess\":false,\"code\":\"COMMON400\",\"message\":\"요청 값 검증 실패\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "AUTH401_2: 토큰 누락 또는 Bearer 형식 오류 / AUTH401_3: 유효하지 않거나 만료된 토큰", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_2", value = "{\"isSuccess\":false,\"code\":\"AUTH401_2\",\"message\":\"토큰 누락 또는 Bearer 형식 오류\",\"result\":null}"), @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_3", value = "{\"isSuccess\":false,\"code\":\"AUTH401_3\",\"message\":\"유효하지 않거나 만료된 토큰\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "RATING403_1: 다른 회원의 평점 수정 금지", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "RATING403_1", value = "{\"isSuccess\":false,\"code\":\"RATING403_1\",\"message\":\"다른 회원의 평점 수정 금지\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "RATING404_1: 평점 없음", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "RATING404_1", value = "{\"isSuccess\":false,\"code\":\"RATING404_1\",\"message\":\"평점 없음\",\"result\":null}") }))
    })
    @PatchMapping("/ratings/{ratingId}")
    public ResponseEntity<ApiResponse<RatingResponse>> update(@io.swagger.v3.oas.annotations.Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
                                                   @PathVariable Long ratingId,
                                                   @Valid @RequestBody UpdateRatingRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("평점 수정에 성공했습니다.", ratingService.update(memberId, ratingId, request)));
    }
    @io.swagger.v3.oas.annotations.Operation(summary = "평점 삭제", description = "Bearer 토큰 필요. 회원 ID는 토큰에서 추출합니다.")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "bearerAuth")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "COMMON200 — 성공", useReturnTypeSchema = true),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "AUTH401_2: 토큰 누락 또는 Bearer 형식 오류 / AUTH401_3: 유효하지 않거나 만료된 토큰", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_2", value = "{\"isSuccess\":false,\"code\":\"AUTH401_2\",\"message\":\"토큰 누락 또는 Bearer 형식 오류\",\"result\":null}"), @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_3", value = "{\"isSuccess\":false,\"code\":\"AUTH401_3\",\"message\":\"유효하지 않거나 만료된 토큰\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "RATING403_1: 다른 회원의 평점 삭제 금지", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "RATING403_1", value = "{\"isSuccess\":false,\"code\":\"RATING403_1\",\"message\":\"다른 회원의 평점 삭제 금지\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "RATING404_1: 평점 없음", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "RATING404_1", value = "{\"isSuccess\":false,\"code\":\"RATING404_1\",\"message\":\"평점 없음\",\"result\":null}") }))
    })
    @DeleteMapping("/ratings/{ratingId}")
    public ResponseEntity<ApiResponse<Void>> delete(@io.swagger.v3.oas.annotations.Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
                                                  @PathVariable Long ratingId) {
        ratingService.delete(memberId, ratingId);
        return ResponseEntity.ok(ApiResponse.ok("평점을 삭제했습니다.", null));
    }
}
