package com.umc.movie.controller;

import com.umc.movie.dto.*;
import com.umc.movie.interceptor.AuthInterceptor;
import com.umc.movie.service.FavoriteService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@io.swagger.v3.oas.annotations.tags.Tag(name = "즐겨찾기")
@RestController
@RequiredArgsConstructor
public class FavoriteController {
    private final FavoriteService favoriteService;

    @io.swagger.v3.oas.annotations.Operation(summary = "즐겨찾기 등록", description = "Bearer 토큰 필요. 회원 ID는 토큰에서 추출합니다.")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "bearerAuth")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "COMMON201 — 성공", useReturnTypeSchema = true),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "COMMON400: 요청 값 검증 실패", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "COMMON400", value = "{\"isSuccess\":false,\"code\":\"COMMON400\",\"message\":\"요청 값 검증 실패\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "AUTH401_2: 토큰 누락 또는 Bearer 형식 오류 / AUTH401_3: 유효하지 않거나 만료된 토큰", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_2", value = "{\"isSuccess\":false,\"code\":\"AUTH401_2\",\"message\":\"토큰 누락 또는 Bearer 형식 오류\",\"result\":null}"), @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_3", value = "{\"isSuccess\":false,\"code\":\"AUTH401_3\",\"message\":\"유효하지 않거나 만료된 토큰\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "MEMBER404_1: 해당 회원 없음", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "MEMBER404_1", value = "{\"isSuccess\":false,\"code\":\"MEMBER404_1\",\"message\":\"해당 회원 없음\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "FAVORITE409_1: 같은 영화에 즐겨찾기 중복 등록", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "FAVORITE409_1", value = "{\"isSuccess\":false,\"code\":\"FAVORITE409_1\",\"message\":\"같은 영화에 즐겨찾기 중복 등록\",\"result\":null}") }))
    })
    @PostMapping("/favorites")
    public ResponseEntity<ApiResponse<FavoriteResponse>> create(
            @io.swagger.v3.oas.annotations.Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
            @RequestBody @Valid CreateFavoriteRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created("즐겨찾기를 등록했습니다.", favoriteService.create(memberId, request)));
    }

    @io.swagger.v3.oas.annotations.Operation(summary = "내 즐겨찾기 조회", description = "Bearer 토큰 필요. 회원 ID는 토큰에서 추출합니다.")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "bearerAuth")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "COMMON200 — 성공", useReturnTypeSchema = true),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "AUTH401_2: 토큰 누락 또는 Bearer 형식 오류 / AUTH401_3: 유효하지 않거나 만료된 토큰", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_2", value = "{\"isSuccess\":false,\"code\":\"AUTH401_2\",\"message\":\"토큰 누락 또는 Bearer 형식 오류\",\"result\":null}"), @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_3", value = "{\"isSuccess\":false,\"code\":\"AUTH401_3\",\"message\":\"유효하지 않거나 만료된 토큰\",\"result\":null}") }))
    })
    @GetMapping("/favorites")
    public ApiResponse<List<FavoriteResponse>> getMyFavorites(@io.swagger.v3.oas.annotations.Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId) {
        return ApiResponse.ok("내 즐겨찾기 목록을 조회했습니다.", favoriteService.getMyFavorites(memberId));
    }

    @io.swagger.v3.oas.annotations.Operation(summary = "즐겨찾기 여부 조회", description = "Bearer 토큰 필요. 회원 ID는 토큰에서 추출합니다.")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "bearerAuth")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "COMMON200 — 성공", useReturnTypeSchema = true),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "COMMON400: 요청 값 검증 실패", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "COMMON400", value = "{\"isSuccess\":false,\"code\":\"COMMON400\",\"message\":\"요청 값 검증 실패\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "AUTH401_2: 토큰 누락 또는 Bearer 형식 오류 / AUTH401_3: 유효하지 않거나 만료된 토큰", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_2", value = "{\"isSuccess\":false,\"code\":\"AUTH401_2\",\"message\":\"토큰 누락 또는 Bearer 형식 오류\",\"result\":null}"), @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_3", value = "{\"isSuccess\":false,\"code\":\"AUTH401_3\",\"message\":\"유효하지 않거나 만료된 토큰\",\"result\":null}") }))
    })
    @GetMapping("/favorites/{movieId}")
    public ApiResponse<FavoriteStatusResponse> getStatus(@io.swagger.v3.oas.annotations.Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
                                                       @PathVariable @Positive Long movieId) {
        return ApiResponse.ok("즐겨찾기 여부를 조회했습니다.", favoriteService.getStatus(memberId, movieId));
    }

    @io.swagger.v3.oas.annotations.Operation(summary = "즐겨찾기 해제", description = "Bearer 토큰 필요. 회원 ID는 토큰에서 추출합니다.")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "bearerAuth")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "COMMON200 — 성공", useReturnTypeSchema = true),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "COMMON400: 요청 값 검증 실패", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "COMMON400", value = "{\"isSuccess\":false,\"code\":\"COMMON400\",\"message\":\"요청 값 검증 실패\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "AUTH401_2: 토큰 누락 또는 Bearer 형식 오류 / AUTH401_3: 유효하지 않거나 만료된 토큰", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_2", value = "{\"isSuccess\":false,\"code\":\"AUTH401_2\",\"message\":\"토큰 누락 또는 Bearer 형식 오류\",\"result\":null}"), @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_3", value = "{\"isSuccess\":false,\"code\":\"AUTH401_3\",\"message\":\"유효하지 않거나 만료된 토큰\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "FAVORITE404_1: 즐겨찾기 없음", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "FAVORITE404_1", value = "{\"isSuccess\":false,\"code\":\"FAVORITE404_1\",\"message\":\"즐겨찾기 없음\",\"result\":null}") }))
    })
    @DeleteMapping("/favorites/{movieId}")
    public ApiResponse<Void> delete(@io.swagger.v3.oas.annotations.Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
                                    @PathVariable @Positive Long movieId) {
        favoriteService.delete(memberId, movieId);
        return ApiResponse.ok("즐겨찾기를 해제했습니다.", null);
    }
}
