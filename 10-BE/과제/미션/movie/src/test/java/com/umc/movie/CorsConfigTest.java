package com.umc.movie;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// 운영처럼 배포된 프론트 주소와 로컬 주소를 쉼표로 함께 넘겼을 때 둘 다 허용되는지 본다
@SpringBootTest(properties = "app.cors.allowed-origins=https://umcine.vercel.app,http://localhost:5173")
@AutoConfigureMockMvc
class CorsConfigTest {

    @Autowired MockMvc mvc;

    @Test
    void allowsEveryConfiguredOrigin() throws Exception {
        for (String origin : new String[]{"https://umcine.vercel.app", "http://localhost:5173"}) {
            mvc.perform(options("/auth/login")
                    .header("Origin", origin)
                    .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", origin));
        }
    }

    @Test
    void rejectsOriginNotInTheList() throws Exception {
        mvc.perform(options("/auth/login")
                .header("Origin", "https://evil.example.com")
                .header("Access-Control-Request-Method", "POST"))
            .andExpect(status().isForbidden())
            .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }
}
