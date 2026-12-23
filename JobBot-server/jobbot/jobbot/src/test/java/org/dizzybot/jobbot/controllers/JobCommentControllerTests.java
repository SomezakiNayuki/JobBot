package org.dizzybot.jobbot.controllers;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class JobCommentControllerTests extends JobApiTest {
    private ResultActions comment() throws Exception {
        return mvc.perform(post(jobPath + "/comments").session(worker).contentType(APPLICATION_JSON)
                .content("{\"content\":\" When? \"}")).andExpect(status().isCreated());
    }

    @Test
    void addCommentAllowsParticipantReplyAndRejectsUnknownRecipient() throws Exception {
        comment();
        String reply = """
                {"content":"Today","replyToUserId":%d}
                """;
        mvc.perform(post(jobPath + "/comments").session(poster).contentType(APPLICATION_JSON)
                        .content(reply.formatted(id(worker))))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.replyToUser.id").value(id(worker)));
        mvc.perform(post(jobPath + "/comments").session(poster).contentType(APPLICATION_JSON)
                        .content(reply.formatted(Long.MAX_VALUE)))
                .andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("RECIPIENT_NOT_FOUND"));
    }

    @Test
    void listCommentsReturnsDiscussionOrRejectsUnknownJob() throws Exception {
        comment();
        mvc.perform(get(jobPath + "/comments")).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].content").value("When?"));
        mvc.perform(get("/api/jobs/{id}/comments", Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    void deleteCommentAllowsAuthorAndRejectsOtherUsers() throws Exception {
        String path = jobPath + "/comments/" + resourceId(comment());
        mvc.perform(delete(path).session(poster)).andExpect(status().isForbidden());
        mvc.perform(delete(path).session(worker)).andExpect(status().isNoContent());
    }
}
