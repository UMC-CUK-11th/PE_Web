package com.umc.movie.controller;

import com.umc.movie.dto.EmailCheckResponse;
import com.umc.movie.dto.NicknameCheckResponse;
import com.umc.movie.annotation.LoginMember;
import com.umc.movie.service.MemberService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import com.umc.movie.dto.ApiResponse;
import com.umc.movie.dto.MemberResponse;
import com.umc.movie.dto.MemberInfoResponse;
import com.umc.movie.dto.MemberUpdateRequest;
import com.umc.movie.dto.SignUpRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequiredArgsConstructor
@RequestMapping("/members")
public class MemberController {

  private final MemberService memberService;

  @Operation(summary = "내 정보 조회", description = "JWT 인증이 필요합니다.", security = @SecurityRequirement(name = "bearerAuth"))
  @GetMapping("/me")
  public ResponseEntity<ApiResponse<MemberInfoResponse>> getMyInfo(
      @LoginMember Long memberId
  ) {
    MemberInfoResponse response = memberService.getMyInfo(memberId);
    return ResponseEntity.ok(ApiResponse.ok("회원 정보를 조회했습니다.", response));
  }

  @Operation(summary = "내 정보 수정", description = "JWT 인증이 필요합니다.", security = @SecurityRequirement(name = "bearerAuth"))
  @PatchMapping("/me")
  public ResponseEntity<ApiResponse<MemberInfoResponse>> updateMyInfo(
      @LoginMember Long memberId,
      @Valid @RequestBody MemberUpdateRequest request
  ) {
    MemberInfoResponse response = memberService.updateMyInfo(memberId, request);
    return ResponseEntity.ok(ApiResponse.ok("회원 정보를 수정했습니다.", response));
  }

  @GetMapping("/nickname/{nickname}")
  public NicknameCheckResponse checkNickname(
      @PathVariable String nickname
  ) {
    return memberService.checkNickname(nickname);
  }

  @GetMapping("/email/{email}")
  public EmailCheckResponse checkEmail(
      @PathVariable String email
  ) {
    return memberService.checkEmail(email);
  }

  @Operation(summary = "회원가입", description = "새 회원을 등록합니다. JWT 인증 불필요.",
      requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(content = @Content(
          mediaType = "application/json", examples = @ExampleObject(value = "{\"email\":\"user@example.com\",\"password\":\"Password1!\",\"nickname\":\"moviefan\"}"))))
  @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "회원가입 성공"),
      @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "입력값 검증 실패"),
      @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "이메일 또는 닉네임 중복")})
  @PostMapping
  public ResponseEntity<ApiResponse<MemberResponse>> signUp(
      @Valid @RequestBody SignUpRequest request
  ) {
    MemberResponse response = memberService.signUp(request);
    return ResponseEntity.status(201)
        .body(ApiResponse.created("회원가입에 성공했습니다.", response));
  }
}
