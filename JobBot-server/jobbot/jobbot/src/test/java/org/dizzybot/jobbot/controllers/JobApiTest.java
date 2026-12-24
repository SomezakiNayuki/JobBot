package org.dizzybot.jobbot.controllers;

import org.junit.jupiter.api.BeforeEach;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.ResultActions;

import java.time.Instant;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

abstract class JobApiTest extends ApiTest {
    MockHttpSession poster;
    MockHttpSession worker;
    String jobPath;
    ResultActions created;

    @BeforeEach
    void publish() throws Exception {
        poster = signedIn("Bob");
        worker = signedIn("Alice");
        created = mvc.perform(post("/api/jobs").session(poster).contentType(APPLICATION_JSON)
                .content(listing("Moving", Instant.now().plusSeconds(86400)))).andExpect(status().isCreated());
        jobPath = "/api/jobs/" + resourceId(created);
    }

    String listing(String title, Instant time) {
        return """
                {"title":"%s","location":"Sydney","time":"%s","pay":50,"description":"Move boxes"}
                """.formatted(title, time);
    }
}
