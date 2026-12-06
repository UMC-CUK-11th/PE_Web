package com.umc.movie;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {"app.cors-origins=https://umcine-example.vercel.app", "logging.level.root=WARN"})
@AutoConfigureMockMvc
class DeploymentCorsTest {
    @Autowired MockMvc mvc;

    @Test
    @DisplayName("설정한 Vercel Origin의 Authorization 사전 요청은 허용한다")
    void configuredVercelOriginCanSendBearerRequests() throws Exception {
        mvc.perform(options("/ratings").header("Origin", "https://umcine-example.vercel.app")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "authorization,content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "https://umcine-example.vercel.app"));
    }

    @Test
    @DisplayName("설정하지 않은 Origin의 요청은 거절한다")
    void unconfiguredOriginIsRejected() throws Exception {
        mvc.perform(options("/ratings").header("Origin", "https://another-site.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }
}
