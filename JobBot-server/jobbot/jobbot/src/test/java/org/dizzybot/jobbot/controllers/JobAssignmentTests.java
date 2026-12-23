package org.dizzybot.jobbot.controllers;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class JobAssignmentTests extends JobApiTest {
    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED) // Both threads need a committed listing.
    void acceptJobAllowsOneConcurrentClaimAndRejectsTheOther() throws Exception {
        var other = signedIn("Sam");
        var pool = Executors.newFixedThreadPool(2);
        var start = new CyclicBarrier(2);
        try {
            var first = pool.submit(() -> claim(worker, start));
            var second = pool.submit(() -> claim(other, start));
            var statuses = List.of(first.get(10, TimeUnit.SECONDS), second.get(10, TimeUnit.SECONDS));
            assertEquals(List.of(200, 409), statuses.stream().sorted().toList());
        } finally {
            pool.shutdownNow();
        }
    }

    private int claim(MockHttpSession session, CyclicBarrier start) throws Exception {
        start.await(5, TimeUnit.SECONDS);
        return mvc.perform(post(jobPath + "/accept").session(session)).andReturn().getResponse().getStatus();
    }

    @Test
    void acceptedJobsReturnsAssignmentsOrRejectsUnknownUser() throws Exception {
        mvc.perform(post(jobPath + "/accept").session(worker)).andExpect(status().isOk());
        String path = "/api/users/{id}/jobs/accepted";
        mvc.perform(get(path, id(worker))).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].employeeId").value(id(worker)));
        mvc.perform(get(path, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    void changeStatusAllowsCompletionAndRejectsReopening() throws Exception {
        mvc.perform(post(jobPath + "/accept").session(worker)).andExpect(status().isOk());
        String path = jobPath + "/status";
        mvc.perform(patch(path).session(worker).contentType(APPLICATION_JSON).content("{\"status\":\"COMPLETED\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("COMPLETED"));
        mvc.perform(patch(path).session(worker).contentType(APPLICATION_JSON).content("{\"status\":\"IN_PROGRESS\"}"))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("INVALID_TRANSITION"));
    }
}
