package org.dizzybot.jobbot.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.dizzybot.jobbot.user.User;
import org.dizzybot.jobbot.user.UserRepository;
import org.dizzybot.jobbot.user.Visa;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
abstract class ApiTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired UserRepository users;

    MockHttpSession signedIn(String name) {
        User user = new User(name, "password", UUID.randomUUID() + "@example.org");
        user.getEligibility().declare(true, true, Visa.NONE, "DEMO");
        var session = new MockHttpSession();
        session.setAttribute("userId", users.save(user).getId());
        return session;
    }

    Long id(MockHttpSession session) {
        return (Long) session.getAttribute("userId");
    }

    long resourceId(ResultActions response) throws Exception {
        return json.readTree(response.andReturn().getResponse().getContentAsByteArray()).required("id").asLong();
    }
}
