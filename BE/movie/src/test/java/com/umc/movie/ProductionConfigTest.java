package com.umc.movie;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.ConfigDataApplicationContextInitializer;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;

import static org.assertj.core.api.Assertions.assertThat;

class ProductionConfigTest {
    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withInitializer(new ConfigDataApplicationContextInitializer())
            .withUserConfiguration(ConfigProbe.class)
            .withPropertyValues("spring.profiles.active=prod",
                    "DB_USER=production-test-user", "DB_PASSWORD=production-test-password",
                    "JWT_SECRET=production-config-test-only-0123456789",
                    "CORS_ORIGINS=https://umcine-example.vercel.app");

    @Test
    @DisplayName("운영은 외부 DB와 Origin을 사용하고 스키마 자동 변경 및 SQL 초기화를 하지 않는다")
    void productionUsesExternalValuesWithoutChangingSchema() {
        runner.withPropertyValues("DB_URL=jdbc:mysql://rds.example:3306/umc_movie").run(context -> {
            assertThat(context).hasNotFailed();
            Environment env = context.getEnvironment();
            assertThat(context.getBean(ConnectionSettings.class).url()).isEqualTo("jdbc:mysql://rds.example:3306/umc_movie");
            assertThat(context.getBean(ConnectionSettings.class).origins()).isEqualTo("https://umcine-example.vercel.app");
            assertThat(env.getProperty("spring.jpa.hibernate.ddl-auto")).isEqualTo("validate");
            assertThat(env.getProperty("spring.sql.init.mode")).isEqualTo("never");
            assertThat(env.getProperty("spring.config.import")).isNull();
            assertThat(env.getProperty("server.address")).isEqualTo("0.0.0.0");
        });
    }

    @Test
    @DisplayName("운영 DB 주소가 없으면 로컬 .env.local로 대체하지 않고 시작에 실패한다")
    void productionWithoutDatabaseUrlFailsInsteadOfUsingLocalCredentials() {
        runner.run(context -> {
            assertThat(context).hasFailed();
            assertThat(context.getStartupFailure()).hasStackTraceContaining("DB_URL");
        });
    }

    @Configuration(proxyBeanMethods = false)
    static class ConfigProbe {
        @Bean
        ConnectionSettings connectionSettings(Environment env) {
            return new ConnectionSettings(env.getRequiredProperty("spring.datasource.url"),
                    env.getRequiredProperty("app.cors-origins"));
        }
    }

    record ConnectionSettings(String url, String origins) {}
}
