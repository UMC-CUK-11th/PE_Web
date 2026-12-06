package com.umc.movie.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "이메일을 입력해주세요.")
        @Email(message = "이메일 형식이 올바르지 않습니다.") @io.swagger.v3.oas.annotations.media.Schema(description = "이메일", example = "challenger@example.com") String email,
        @NotBlank(message = "비밀번호를 입력해주세요.") @io.swagger.v3.oas.annotations.media.Schema(description = "대문자·소문자·숫자·특수문자 포함, 8자 이상, UTF-8 72바이트 이하", example = "Umcine123!") String password
) {}
