package org.dizzybot.jobbot.controllers;

import org.dizzybot.jobbot.entities.Job;
import org.dizzybot.jobbot.entities.User;
import org.dizzybot.jobbot.repositories.JobRepository;
import org.dizzybot.jobbot.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:assignments;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.jpa.properties.hibernate.auto_quote_keyword=true",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.open-in-view=false"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class JobAssignmentTests {
    @Autowired MockMvc mvc;
    @Autowired UserRepository users;
    @Autowired JobRepository jobs;

    @Test
    void onlyOneWorkerCanAcceptAndOnlyThatWorkerCanChangeStatus() throws Exception {
        User poster = users.save(new User("Bob", "password", "bob@example.org"));
        Long worker = users.save(new User("Alice", "password", "alice@example.org")).getId();
        Long other = users.save(new User("Sam", "password", "sam@example.org")).getId();
        Long id = jobs.save(new Job("Moving", 50, "Sydney", LocalDateTime.now(), "Move boxes", poster)).getId();
        String accept = "/api/job/accept/" + id;
        String status = "/api/job/setStatus/" + id;
        String current = "/api/job/get/" + worker + "/accepted";

        mvc.perform(get("/api/job/get")).andExpect(jsonPath("$[0].available").value(true))
                .andExpect(jsonPath("$[0].employerId").value(poster.getId()));
        mvc.perform(post(accept).contentType(APPLICATION_JSON).content(worker.toString()))
                .andExpect(status().isUnauthorized());
        mvc.perform(post(accept).sessionAttr("userId", other).contentType(APPLICATION_JSON).content(worker.toString()))
                .andExpect(status().isForbidden());
        mvc.perform(post(accept).sessionAttr("userId", worker).contentType(APPLICATION_JSON).content(worker.toString())
                        .header("Origin", "http://localhost:4200"))
                .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Credentials", "true"));
        mvc.perform(post(accept).sessionAttr("userId", other).contentType(APPLICATION_JSON).content(other.toString()))
                .andExpect(status().isConflict());
        mvc.perform(get(current)).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(id))
                .andExpect(jsonPath("$[0].available").value(false))
                .andExpect(jsonPath("$[0].employeeId").value(worker))
                .andExpect(jsonPath("$[0].jobStatusEnum").value("IN_PROGRESS"));

        mvc.perform(post(status).sessionAttr("userId", poster.getId()).contentType(APPLICATION_JSON)
                .content("{\"status\":\"COMPLETED\"}")).andExpect(status().isForbidden());
        mvc.perform(post(status).sessionAttr("userId", worker).contentType(APPLICATION_JSON)
                .content("{\"status\":\"POSTING\"}")).andExpect(status().isBadRequest());
        for (String next : List.of("DELAYED", "IN_PROGRESS", "COMPLETED")) {
            mvc.perform(post(status).sessionAttr("userId", worker).contentType(APPLICATION_JSON)
                    .content("{\"status\":\"" + next + "\"}")).andExpect(status().isOk());
            mvc.perform(get(current)).andExpect(jsonPath("$[0].jobStatusEnum").value(next));
        }
    }
}
