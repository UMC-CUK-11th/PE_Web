package com.umc.movie.controller;

import com.umc.movie.dto.*;
import com.umc.movie.interceptor.AuthInterceptor;
import com.umc.movie.service.MemberService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@io.swagger.v3.oas.annotations.tags.Tag(name = "회원")
@RestController
@RequiredArgsConstructor
@RequestMapping("/members")
public class MemberController {
    private final MemberService memberService;
    @io.swagger.v3.oas.annotations.Operation(summary = "닉네임 중복 확인", description = "공개 API. 토큰이 필요하지 않습니다.")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "닉네임 사용 가능 여부 반환", useReturnTypeSchema = true)
    })
    @GetMapping("/nickname/{nickname}")
    public NicknameCheckResponse checkNickname(@PathVariable String nickname) {
        return memberService.checkNickname(nickname);
    }
    @io.swagger.v3.oas.annotations.Operation(summary = "이메일 중복 확인", description = "공개 API. 토큰이 필요하지 않습니다.")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "이메일 사용 가능 여부 반환", useReturnTypeSchema = true)
    })
    @GetMapping("/email/{email}")
    public EmailCheckResponse checkEmail(@PathVariable String email) {
        return memberService.checkEmail(email);
    }
    @io.swagger.v3.oas.annotations.Operation(summary = "회원가입", description = "공개 API. 토큰이 필요하지 않습니다.")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "COMMON201 — 성공", useReturnTypeSchema = true),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "COMMON400: 요청 값 검증 실패", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "COMMON400", value = "{\"isSuccess\":false,\"code\":\"COMMON400\",\"message\":\"요청 값 검증 실패\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "COMMON409: 이메일 또는 닉네임 중복", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "COMMON409", value = "{\"isSuccess\":false,\"code\":\"COMMON409\",\"message\":\"이메일 또는 닉네임 중복\",\"result\":null}") }))
    })
    @PostMapping
    public ResponseEntity<ApiResponse<MemberResponse>> signUp(@Valid @RequestBody SignUpRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created("회원가입에 성공했습니다.", memberService.signUp(request)));
    }

    @io.swagger.v3.oas.annotations.Operation(summary = "내 정보 조회", description = "Bearer 토큰 필요. 회원 ID는 토큰에서 추출합니다.")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "bearerAuth")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "COMMON200 — 성공", useReturnTypeSchema = true),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "AUTH401_2: 토큰 누락 또는 Bearer 형식 오류 / AUTH401_3: 유효하지 않거나 만료된 토큰", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_2", value = "{\"isSuccess\":false,\"code\":\"AUTH401_2\",\"message\":\"토큰 누락 또는 Bearer 형식 오류\",\"result\":null}"), @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_3", value = "{\"isSuccess\":false,\"code\":\"AUTH401_3\",\"message\":\"유효하지 않거나 만료된 토큰\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "MEMBER404_1: 해당 회원 없음", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "MEMBER404_1", value = "{\"isSuccess\":false,\"code\":\"MEMBER404_1\",\"message\":\"해당 회원 없음\",\"result\":null}") }))
    })
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<MemberInfoResponse>> getMyInfo(
            @io.swagger.v3.oas.annotations.Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId) {
        return ResponseEntity.ok(ApiResponse.ok("회원 정보를 조회했습니다.", memberService.getMyInfo(memberId)));
    }

    @io.swagger.v3.oas.annotations.Operation(summary = "내 정보 수정", description = "Bearer 토큰 필요. 회원 ID는 토큰에서 추출합니다.")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "bearerAuth")
    @io.swagger.v3.oas.annotations.responses.ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "COMMON200 — 성공", useReturnTypeSchema = true),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "COMMON400: 요청 값 검증 실패", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "COMMON400", value = "{\"isSuccess\":false,\"code\":\"COMMON400\",\"message\":\"요청 값 검증 실패\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "AUTH401_2: 토큰 누락 또는 Bearer 형식 오류 / AUTH401_3: 유효하지 않거나 만료된 토큰", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_2", value = "{\"isSuccess\":false,\"code\":\"AUTH401_2\",\"message\":\"토큰 누락 또는 Bearer 형식 오류\",\"result\":null}"), @io.swagger.v3.oas.annotations.media.ExampleObject(name = "AUTH401_3", value = "{\"isSuccess\":false,\"code\":\"AUTH401_3\",\"message\":\"유효하지 않거나 만료된 토큰\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "MEMBER404_1: 해당 회원 없음", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "MEMBER404_1", value = "{\"isSuccess\":false,\"code\":\"MEMBER404_1\",\"message\":\"해당 회원 없음\",\"result\":null}") })),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "MEMBER409_1: 닉네임 중복", content = @io.swagger.v3.oas.annotations.media.Content(mediaType = "application/json", examples = { @io.swagger.v3.oas.annotations.media.ExampleObject(name = "MEMBER409_1", value = "{\"isSuccess\":false,\"code\":\"MEMBER409_1\",\"message\":\"닉네임 중복\",\"result\":null}") }))
    })
    @PatchMapping("/me")
    public ResponseEntity<ApiResponse<MemberInfoResponse>> updateMyInfo(
            @io.swagger.v3.oas.annotations.Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
            @Valid @RequestBody MemberUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("회원 정보를 수정했습니다.", memberService.updateMyInfo(memberId, request)));
    }
}
