package com.umc.movie.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import com.umc.movie.config.SwaggerConfig;

import com.umc.movie.dto.ApiResponse;
import com.umc.movie.dto.AvailabilityResponse;
import com.umc.movie.dto.MemberResponse;
import com.umc.movie.dto.SignUpRequest;
import com.umc.movie.dto.MemberInfoResponse;
import com.umc.movie.dto.UpdateMemberRequest;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import com.umc.movie.service.MemberService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "회원")
@RestController
@RequiredArgsConstructor
@RequestMapping("/members")
public class MemberController {

    private final MemberService memberService;

    @Operation(summary = "내 정보 조회",
            description = "Bearer 토큰이 필요합니다.",
            security = @SecurityRequirement(name = SwaggerConfig.BEARER_AUTH),
            responses = {
                    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "요청 성공"),
                    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "AUTH401_2 (토큰 없음), AUTH401_3 (유효하지 않은 토큰), AUTH401_4 (토큰 만료)"),
                    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "MEMBER404_1 (회원 없음)")
            })
    @GetMapping("/me")
    public ApiResponse<MemberInfoResponse> getMe(@Parameter(hidden = true) @RequestAttribute("memberId") Long memberId) {
        return ApiResponse.ok("내 정보를 조회했습니다.", memberService.getMe(memberId));
    }

    @Operation(summary = "내 정보 수정",
            description = "Bearer 토큰이 필요합니다.",
            security = @SecurityRequirement(name = SwaggerConfig.BEARER_AUTH),
            responses = {
                    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "요청 성공"),
                    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "COMMON4001 (입력값 검증 실패), COMMON4002 (JSON 형식 오류)"),
                    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "AUTH401_2 (토큰 없음), AUTH401_3 (유효하지 않은 토큰), AUTH401_4 (토큰 만료)"),
                    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "MEMBER404_1 (회원 없음)"),
                    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "MEMBER409_1 (중복 닉네임), COMMON4091 (DB 제약 위반)")
            })
    @PatchMapping("/me")
    public ApiResponse<MemberInfoResponse> updateMe(@Parameter(hidden = true) @RequestAttribute("memberId") Long memberId,
                                                  @Valid @RequestBody UpdateMemberRequest request) {
        return ApiResponse.ok("내 정보를 수정했습니다.", memberService.updateMe(memberId, request));
    }

    @Operation(summary = "닉네임 사용 가능 여부 확인",
            description = "로그인 없이 사용할 수 있는 공개 API입니다.",
            responses = {
                    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "요청 성공")
            })
    @GetMapping("/nickname/{nickname}")
    public AvailabilityResponse checkNickname(@PathVariable String nickname) {
        return memberService.checkNickname(nickname);
    }

    @Operation(summary = "이메일 사용 가능 여부 확인",
            description = "로그인 없이 사용할 수 있는 공개 API입니다.",
            responses = {
                    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "요청 성공")
            })
    @GetMapping("/email/{email}")
    public AvailabilityResponse checkEmail(@PathVariable String email) {
        return memberService.checkEmail(email);
    }

    @Operation(summary = "회원가입",
            description = "로그인 없이 사용할 수 있는 공개 API입니다.",
            responses = {
                    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "요청 성공"),
                    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "COMMON4001 (입력값 검증 실패), COMMON4002 (JSON 형식 오류)"),
                    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "COMMON4091 또는 COMMON4092 (이미 사용 중인 이메일 또는 닉네임)")
            })
    @PostMapping
    public ResponseEntity<ApiResponse<MemberResponse>> signUp(
            @Valid @RequestBody SignUpRequest request
    ) {
        MemberResponse response = memberService.signUp(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("회원가입에 성공했습니다.", response));
    }
}
