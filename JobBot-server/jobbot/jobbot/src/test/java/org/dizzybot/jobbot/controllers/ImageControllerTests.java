package org.dizzybot.jobbot.controllers;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

import java.util.Base64;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class ImageControllerTests extends JobApiTest {
    private static final String PNG =
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

    private ResultActions upload() throws Exception {
        return mvc.perform(multipart(jobPath + "/images").file("file", Base64.getDecoder().decode(PNG)).session(poster))
                .andExpect(status().isCreated());
    }

    @Test
    void addImageAcceptsPngAndRejectsInvalidBytes() throws Exception {
        upload().andExpect(jsonPath("$.id").isNumber());
        mvc.perform(multipart(jobPath + "/images").file("file", new byte[]{1, 2}).session(poster))
                .andExpect(status().isUnsupportedMediaType()).andExpect(jsonPath("$.code").value("INVALID_IMAGE"));
    }

    @Test
    void getImagesReturnsImagesOrRejectsUnknownJob() throws Exception {
        upload();
        mvc.perform(get(jobPath + "/images")).andExpect(status().isOk()).andExpect(jsonPath("$[0].image").value(PNG));
        mvc.perform(get("/api/jobs/{id}/images", Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    void deleteImageRemovesExistingImageAndRejectsMissingImage() throws Exception {
        String path = jobPath + "/images/" + resourceId(upload());
        mvc.perform(delete(path).session(poster)).andExpect(status().isNoContent());
        mvc.perform(delete(path).session(poster)).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("IMAGE_NOT_FOUND"));
    }
}
