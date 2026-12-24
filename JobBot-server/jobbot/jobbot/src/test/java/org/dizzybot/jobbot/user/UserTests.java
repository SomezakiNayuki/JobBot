package org.dizzybot.jobbot.user;

import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class UserTests {
    private final User user = new User("Bob", "password", "bob@example.org");

    @Test
    void profileAcceptsAdultAndRejectsUnderage() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            var profile = user.getProfile();
            profile.setAge(18);
            assertTrue(validator.validate(profile).isEmpty());
            profile.setAge(17);
            assertEquals(1, validator.validate(profile).size());
        }
    }

    @Test
    void fromCodeRecognizesKnownVisaAndRejectsUnknownCode() {
        assertEquals(Visa.STUDENT_VISA, Visa.fromCode("500"));
        assertThrows(IllegalArgumentException.class, () -> Visa.fromCode("invalid"));
    }

    @Test
    void eligibilityAllowsStudentAndRejectsVisitor() {
        WorkEligibility eligibility = user.getEligibility();
        eligibility.declare(true, false, Visa.STUDENT_VISA, "123");
        assertTrue(eligibility.isEligibleToWork());
        eligibility.declare(true, false, Visa.VISITOR, "123");
        assertFalse(eligibility.isEligibleToWork());
    }
}
