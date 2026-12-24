package org.dizzybot.jobbot.job;

import org.dizzybot.jobbot.user.User;
import org.dizzybot.jobbot.user.UserService;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.mockito.Mockito.*;

class JobServiceTests {
    @Test
    void workerCanClaimJobWithoutDeclaringEligibility() {
        Clock clock = Clock.fixed(Instant.EPOCH, ZoneOffset.UTC);
        JobRepository jobs = mock(JobRepository.class);
        UserService users = mock(UserService.class);
        JobService service = new JobService(jobs, mock(JobMapper.class), users, clock);
        User employer = mock(User.class);
        User worker = new User("Alice", "password", "alice@example.org");
        when(employer.getId()).thenReturn(1L);
        when(jobs.findById(7L)).thenReturn(Optional.of(new Job(employer)));
        when(users.require(2L)).thenReturn(worker);
        when(jobs.claim(7L, worker, clock.instant())).thenReturn(1);

        service.accept(7L, 2L);

        verify(jobs).claim(7L, worker, clock.instant());
    }
}
