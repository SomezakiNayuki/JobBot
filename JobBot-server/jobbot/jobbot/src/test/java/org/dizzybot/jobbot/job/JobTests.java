package org.dizzybot.jobbot.job;

import org.dizzybot.jobbot.common.exception.BusinessException;
import org.dizzybot.jobbot.user.User;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;

import static org.dizzybot.jobbot.common.exception.ErrorCode.INVALID_PAY;
import static org.junit.jupiter.api.Assertions.*;

class JobTests {
    private final Instant now = Instant.parse("2030-01-01T00:00:00Z");
    private final Instant start = now.plusSeconds(60);
    private final Job job = new Job(new User("Bob", "password", "bob@example.org"));

    @Test
    void updateAcceptsCentsAndRejectsFractionalCents() {
        update("10.50");
        assertEquals(new BigDecimal("10.50"), job.getPay());
        assertEquals(INVALID_PAY, assertThrows(BusinessException.class, () -> update("10.501")).getCode());
    }

    @Test
    void openListingIsExpiredFromItsStartTime() {
        update("10.50");
        assertEquals(JobStatus.POSTING, job.statusAt(start.minusNanos(1)));
        assertTrue(job.availableAt(start.minusNanos(1)));
        assertEquals(JobStatus.EXPIRED, job.statusAt(start));
        assertFalse(job.availableAt(start));
        assertEquals(JobStatus.EXPIRED, job.statusAt(start.plusSeconds(1)));
    }

    @Test
    void statusCanChangeWithoutAnAssignmentOrPriorTransition() {
        job.changeStatus(JobStatus.COMPLETED);
        assertEquals(JobStatus.COMPLETED, job.getStatus());
        job.changeStatus(JobStatus.IN_PROGRESS);
        assertEquals(JobStatus.IN_PROGRESS, job.getStatus());
    }

    private void update(String pay) {
        job.update("Moving", new BigDecimal(pay), "Sydney", start, "Move boxes", now);
    }
}
