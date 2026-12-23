package org.dizzybot.jobbot.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.dizzybot.jobbot.entities.Job;
import org.dizzybot.jobbot.entities.User;
import org.dizzybot.jobbot.repositories.JobRepository;
import org.dizzybot.jobbot.repositories.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:comments;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.jpa.properties.hibernate.auto_quote_keyword=true",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.open-in-view=false"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class JobCommentControllerTests {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired UserRepository users;
    @Autowired JobRepository jobs;

    private Long jobId;
    private User poster;
    private User worker;
    private MockHttpSession posterSession;
    private MockHttpSession workerSession;

    @BeforeEach
    void setup() throws Exception {
        String email = UUID.randomUUID() + "@example.org";
        posterSession = register("Bob", "bob-" + email);
        register("Alice", "alice-" + email);
        poster = users.findByEmail("bob-" + email);
        worker = users.findByEmail("alice-" + email);
        workerSession = (MockHttpSession) mvc.perform(post("/api/user/authenticate")
                        .contentType(APPLICATION_JSON).content(json.writeValueAsString(
                                Map.of("email", worker.getEmail(), "password", "password"))))
                .andExpect(status().isOk()).andReturn().getRequest().getSession(false);
        jobId = jobs.save(new Job("Moving", 50, "Sydney", LocalDateTime.now(), "Move boxes", poster)).getId();
    }

    private MockHttpSession register(String name, String email) throws Exception {
        return (MockHttpSession) mvc.perform(post("/api/user/create")
                        .contentType(APPLICATION_JSON).content(json.writeValueAsString(
                                Map.of("username", name, "email", email, "password", "password"))))
                .andExpect(status().isCreated()).andReturn().getRequest().getSession(false);
    }

    private MockHttpServletRequestBuilder add(User author, User recipient, String content) throws Exception {
        var body = new org.dizzybot.jobbot.controllers.job.requests.JobComment();
        body.authorId = author.getId();
        body.replyToUserId = recipient == null ? null : recipient.getId();
        body.content = content;
        return post("/api/job/addComment/{id}", jobId).contentType(APPLICATION_JSON)
                .content(json.writeValueAsString(body));
    }

    private long send(MockHttpSession session, User author, User recipient, String content) throws Exception {
        var response = mvc.perform(add(author, recipient, content).session(session))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("SUCCESS"))
                .andExpect(jsonPath("$.payload.author.id").value(author.getId()))
                .andExpect(jsonPath("$.payload.id").isNumber()).andReturn().getResponse();
        return json.readTree(response.getContentAsString()).at("/payload/id").asLong();
    }

    @Test
    void listsRepeatedRepliesAndOnlyLetsEachAuthorDeleteTheirOwnMessages() throws Exception {
        long question = send(workerSession, worker, null, " When? ");
        long reply = send(posterSession, poster, worker, "Today");
        send(posterSession, poster, worker, "At noon");
        String list = "/api/job/get/" + jobId + "/comments";
        mvc.perform(get(list)).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].content").value("When?"))
                .andExpect(jsonPath("$[0].replyToUser").doesNotExist())
                .andExpect(jsonPath("$[1].author.username").value("Bob"))
                .andExpect(jsonPath("$[1].author.email").doesNotExist())
                .andExpect(jsonPath("$[1].replyToUser.username").value("Alice"));

        String remove = "/api/job/deleteComment/{job}/{user}/{comment}";
        mvc.perform(delete(remove, jobId, poster.getId(), question).session(posterSession))
                .andExpect(status().isForbidden());
        mvc.perform(delete(remove, jobId, worker.getId(), question).session(posterSession))
                .andExpect(status().isForbidden());
        mvc.perform(delete(remove, jobId, worker.getId(), reply).session(workerSession))
                .andExpect(status().isForbidden());
        mvc.perform(delete(remove, -1, worker.getId(), question).session(workerSession))
                .andExpect(status().isNotFound());
        mvc.perform(delete(remove, jobId, worker.getId(), question).session(workerSession))
                .andExpect(status().isOk());
        mvc.perform(delete(remove, jobId, poster.getId(), reply).session(posterSession))
                .andExpect(status().isOk());
        mvc.perform(get(list)).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].content").value("At noon"))
                .andExpect(jsonPath("$[0].replyToUser.username").value("Alice"));
    }

    @Test
    void acceptsCredentialedRequestsFromTheJobCard() throws Exception {
        mvc.perform(options("/api/job/deleteComment/{job}/{user}/1", jobId, worker.getId())
                        .header("Origin", "http://localhost:4200")
                        .header("Access-Control-Request-Method", "DELETE"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4200"))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));
    }

    @Test
    void rejectsAnonymousSpoofedInvalidAndStaleRequests() throws Exception {
        mvc.perform(add(worker, null, "Hello")).andExpect(status().isUnauthorized());
        mvc.perform(add(worker, null, "Hello").session(posterSession)).andExpect(status().isForbidden());
        mvc.perform(add(worker, null, "  ").session(workerSession)).andExpect(status().isBadRequest());
        mvc.perform(add(worker, null, "a".repeat(256)).session(workerSession)).andExpect(status().isBadRequest());
        mvc.perform(add(worker, poster, "Hello").session(workerSession)).andExpect(status().isNotFound());
        mvc.perform(post("/api/user/logout").session(workerSession)).andExpect(status().isNoContent());
        assertTrue(workerSession.isInvalid());
        mvc.perform(delete("/api/job/deleteComment/{job}/{user}/1", jobId, worker.getId()))
                .andExpect(status().isUnauthorized());
    }
}
