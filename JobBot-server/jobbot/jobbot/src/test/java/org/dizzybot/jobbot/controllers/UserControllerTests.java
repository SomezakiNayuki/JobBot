package org.dizzybot.jobbot.controllers;

import org.dizzybot.jobbot.user.User;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class UserControllerTests extends ApiTest {
    @Test
    void registerCreatesUserAndRejectsDuplicateEmail() throws Exception {
        String input = """
                {"username":"Bob","email":"bob@example.org","password":"password"}
                """;
        mvc.perform(post("/api/user/create").contentType(APPLICATION_JSON).content(input))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.payload.userId").isNumber());
        mvc.perform(post("/api/user/create").contentType(APPLICATION_JSON).content(input))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("EMAIL_TAKEN"));
    }

    @Test
    void authenticateAcceptsCorrectPasswordAndRejectsWrongPassword() throws Exception {
        User user = users.save(new User("Bob", "password", "bob@example.org"));
        String input = """
                {"email":"bob@example.org","password":"%s"}
                """;
        mvc.perform(post("/api/user/authenticate").contentType(APPLICATION_JSON).content(input.formatted("password")))
                .andExpect(status().isOk()).andExpect(request().sessionAttribute("userId", user.getId()));
        mvc.perform(post("/api/user/authenticate").contentType(APPLICATION_JSON).content(input.formatted("wrong")))
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }

    @Test
    void logoutInvalidatesSessionAndToleratesMissingSession() throws Exception {
        var session = signedIn("Bob");
        mvc.perform(post("/api/user/logout").session(session)).andExpect(status().isNoContent());
        assertTrue(session.isInvalid());
        mvc.perform(post("/api/user/logout")).andExpect(status().isNoContent());
        mvc.perform(post("/api/jobs/1/accept")).andExpect(status().isUnauthorized());
    }

    @Test
    void getUserReturnsPublicProfileOrNotFound() throws Exception {
        mvc.perform(get("/api/users/{id}", id(signedIn("Alice"))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.username").value("Alice"))
                .andExpect(jsonPath("$.password").doesNotExist());
        mvc.perform(get("/api/users/{id}", Long.MAX_VALUE)).andExpect(status().isNotFound());
    }
}
