package com.umc.movie.controller;

import com.umc.movie.dto.*;
import com.umc.movie.interceptor.AuthInterceptor;
import com.umc.movie.service.MovieRecordService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@io.swagger.v3.oas.annotations.tags.Tag(name = "영화 기록")
@RestController
@RequiredArgsConstructor
public class MovieRecordController {
    private final MovieRecordService movieRecordService;

    @io.swagger.v3.oas.annotations.Operation(summary = "평점과 즐겨찾기를 하나의 트랜잭션으로 저장", description = "Bearer 토큰 필요. 회원 ID는 토큰에서 추출합니다.")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "bearerAuth")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "COMMON201 — 성공", useReturnTypeSchema = true),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "COMMON400: 요청 값 검증 실패", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "COMMON400", value = "{\"isSuccess\":false,\"code\":\"COMMON400\",\"message\":\"요청 값 검증 실패\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "AUTH401_2: 토큰 누락 또는 Bearer 형식 오류 / AUTH401_3: 유효하지 않거나 만료된 토큰", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_2", value = "{\"isSuccess\":false,\"code\":\"AUTH401_2\",\"message\":\"토큰 누락 또는 Bearer 형식 오류\",\"result\":null}"), @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_3", value = "{\"isSuccess\":false,\"code\":\"AUTH401_3\",\"message\":\"유효하지 않거나 만료된 토큰\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "MEMBER404_1: 해당 회원 없음", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "MEMBER404_1", value = "{\"isSuccess\":false,\"code\":\"MEMBER404_1\",\"message\":\"해당 회원 없음\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "RATING409_1: 평점 중복 / FAVORITE409_1: 즐겨찾기 중복", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "RATING409_1", value = "{\"isSuccess\":false,\"code\":\"RATING409_1\",\"message\":\"평점 중복\",\"result\":null}"), @io.swagger.v3.oas.annotations.media.ExampleObject(name = "FAVORITE409_1", value = "{\"isSuccess\":false,\"code\":\"FAVORITE409_1\",\"message\":\"즐겨찾기 중복\",\"result\":null}") }))
    })
    @PostMapping("/movie-records")
    public ResponseEntity<ApiResponse<MovieRecordResponse>> create(
            @io.swagger.v3.oas.annotations.Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
            @RequestBody @Valid CreateMovieRecordRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created("영화 기록을 저장했습니다.", movieRecordService.create(memberId, request)));
    }
}
