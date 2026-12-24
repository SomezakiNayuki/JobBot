package org.dizzybot.jobbot.common.exception;

import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validation;
import org.dizzybot.jobbot.api.model.Credentials;
import org.dizzybot.jobbot.api.model.JobInput;
import org.dizzybot.jobbot.api.model.Registration;
import org.dizzybot.jobbot.common.message.Messages;
import org.junit.jupiter.api.Test;
import org.springframework.context.support.ResourceBundleMessageSource;

import static org.dizzybot.jobbot.common.exception.ErrorCode.*;
import static org.junit.jupiter.api.Assertions.*;

class ApiExceptionHandlerTests {
    private final ApiExceptionHandler handler;

    ApiExceptionHandlerTests() {
        var source = new ResourceBundleMessageSource();
        source.setBasename("messages");
        handler = new ApiExceptionHandler(new Messages(source));
    }

    @Test
    void onlyAuthFailuresIncludeMessages() {
        assertNotNull(handler.business(INVALID_CREDENTIALS.exception()).getDetail());
        assertNotNull(handler.business(EMAIL_TAKEN.exception()).getDetail());
        for (var code : new ErrorCode[]{SIGN_IN_REQUIRED, INVALID_IMAGE, JOB_NOT_FOUND, NOT_OWNER}) {
            var problem = handler.business(code.exception());
            assertEquals(code.getStatus().value(), problem.getStatus());
            assertEquals(code.name(), problem.getProperties().get("code"));
            assertNull(problem.getDetail());
        }
    }

    @Test
    void missingFieldsAreReportedOnlyForAuthForms() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            for (var form : new Object[]{new Credentials(), new Registration()}) {
                var problem = handler.validation(new ConstraintViolationException(validator.validate(form)));
                assertNotNull(problem.getDetail());
                assertTrue(problem.getProperties().containsKey("errors"));
            }
            var job = handler.validation(new ConstraintViolationException(validator.validate(new JobInput())));
            assertNull(job.getDetail());
            assertFalse(job.getProperties().containsKey("errors"));
        }
    }
}
