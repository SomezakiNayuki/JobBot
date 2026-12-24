package org.dizzybot.jobbot.controllers;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class JobControllerTests extends JobApiTest {
    @Test
    void postJobAcceptsFutureStartAndRejectsPastStart() throws Exception {
        created.andExpect(jsonPath("$.available").value(true)).andExpect(jsonPath("$.employerId").value(id(poster)));
        mvc.perform(post("/api/jobs").session(poster).contentType(APPLICATION_JSON)
                        .content(listing("Moving", Instant.EPOCH)))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_SCHEDULE"));
    }

    @Test
    void getJobReturnsListingOrNotFound() throws Exception {
        mvc.perform(get(jobPath)).andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Moving"));
        mvc.perform(get("/api/jobs/{id}", Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    void listJobsAllowsConfiguredOriginAndRejectsUnknownOrigin() throws Exception {
        mvc.perform(get("/api/jobs").header("Origin", "http://localhost:4200"))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].employerId").value(id(poster)));
        mvc.perform(get("/api/jobs").header("Origin", "https://untrusted.invalid"))
                .andExpect(status().isForbidden());
    }

    @Test
    void postedJobsReturnsListingsOrRejectsUnknownUser() throws Exception {
        String path = "/api/users/{id}/jobs/posted";
        mvc.perform(get(path, id(poster))).andExpect(status().isOk()).andExpect(jsonPath("$[0].title").value("Moving"));
        mvc.perform(get(path, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    void replaceJobAllowsOwnerAndRejectsOtherUsers() throws Exception {
        String updated = listing("Packing", Instant.now().plusSeconds(3600));
        mvc.perform(put(jobPath).session(poster).contentType(APPLICATION_JSON).content(updated))
                .andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Packing"));
        mvc.perform(put(jobPath).session(worker).contentType(APPLICATION_JSON).content(updated))
                .andExpect(status().isForbidden()).andExpect(jsonPath("$.code").value("NOT_OWNER"));
    }

    @Test
    void onlyOwnerCanEditAssignedJobWithoutChangingAssignment() throws Exception {
        mvc.perform(post(jobPath + "/accept").session(worker)).andExpect(status().isOk());
        String updated = listing("Packing", Instant.now().plusSeconds(3600));
        mvc.perform(put(jobPath).session(worker).contentType(APPLICATION_JSON).content(updated))
                .andExpect(status().isForbidden()).andExpect(jsonPath("$.code").value("NOT_OWNER"));
        mvc.perform(put(jobPath).session(poster).contentType(APPLICATION_JSON).content(updated))
                .andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Packing"))
                .andExpect(jsonPath("$.employeeId").value(id(worker)))
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.available").value(false));
        mvc.perform(delete(jobPath).session(poster)).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("JOB_UNAVAILABLE"));
    }

    @Test
    void deleteJobAllowsOwnerAndRejectsMissingJob() throws Exception {
        mvc.perform(delete(jobPath).session(poster)).andExpect(status().isNoContent());
        mvc.perform(delete(jobPath).session(poster)).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("JOB_NOT_FOUND"));
    }
}
