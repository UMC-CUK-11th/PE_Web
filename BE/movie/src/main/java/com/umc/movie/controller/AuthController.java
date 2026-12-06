package com.umc.movie.controller;

import com.umc.movie.dto.ApiResponse;
import com.umc.movie.dto.LoginRequest;
import com.umc.movie.dto.LoginResponse;
import com.umc.movie.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@io.swagger.v3.oas.annotations.tags.Tag(name = "인증")
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @io.swagger.v3.oas.annotations.Operation(summary = "로그인 및 액세스 토큰 발급", description = "공개 API. 토큰이 필요하지 않습니다.")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "COMMON200 — 성공", useReturnTypeSchema = true),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "COMMON400: 요청 값 검증 실패", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "COMMON400", value = "{\"isSuccess\":false,\"code\":\"COMMON400\",\"message\":\"요청 값 검증 실패\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "AUTH401_1: 이메일 또는 비밀번호 불일치", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_1", value = "{\"isSuccess\":false,\"code\":\"AUTH401_1\",\"message\":\"이메일 또는 비밀번호 불일치\",\"result\":null}") }))
    })
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("로그인에 성공했습니다.", authService.login(request)));
    }
}
