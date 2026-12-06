package com.umc.movie.dto;

import jakarta.validation.constraints.*;

public record SignUpRequest(
        @NotBlank(message = "이메일을 입력해 주세요.")
        @Email(message = "올바른 이메일 형식이 아닙니다.")
        @Size(max = 254, message = "이메일은 254자 이하여야 합니다.") @io.swagger.v3.oas.annotations.media.Schema(description = "이메일", example = "challenger@example.com") String email,
        @NotBlank(message = "비밀번호를 입력해 주세요.")
        @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*]).{8,}$",
                message = "비밀번호는 대문자/소문자/숫자/특수문자를 포함한 8자 이상이어야 합니다.")
        @Size(max = 72, message = "비밀번호가 너무 깁니다.") @io.swagger.v3.oas.annotations.media.Schema(description = "대문자·소문자·숫자·특수문자 포함, 8자 이상, UTF-8 72바이트 이하", example = "Umcine123!") String password,
        @NotBlank(message = "닉네임을 입력해 주세요.")
        @Size(min = 2, max = 12, message = "닉네임은 2자 이상 12자 이하여야 합니다.") @io.swagger.v3.oas.annotations.media.Schema(description = "2~12자 닉네임", example = "영화조아") String nickname
) {}
