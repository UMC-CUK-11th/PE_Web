package com.umc.movie.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {
    public static final String BEARER_AUTH = "bearerAuth";
    @Bean
    public OpenAPI movieOpenAPI() {
        return new OpenAPI().info(new Info().title("UMCine 영화 서비스 API").version("v1")
                .description("9주차: 회원·인증·평점·즐겨찾기·영화 기록. 공개 API에는 토큰이 필요하지 않습니다."))
                .components(new Components().addSecuritySchemes(BEARER_AUTH,
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")));
    }
}
