package org.dizzybot.jobbot.job;

import jakarta.validation.ConstraintViolationException;
import org.dizzybot.jobbot.outcome.Outcome;
import org.dizzybot.jobbot.payment.Payment;
import org.dizzybot.jobbot.user.User;
import org.dizzybot.jobbot.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest(showSql = false)
@ActiveProfiles("test")
class MarketplacePersistenceTests {
    @Autowired UserRepository users;
    @Autowired JobRepository jobs;
    @Autowired TestEntityManager em;

    @Test
    void findByEmailLoadsLinkedRecordsOrReturnsEmpty() {
        users.saveAndFlush(new User("Bob", "password", "bob@example.org"));
        em.clear();
        User saved = users.findByEmail("bob@example.org").orElseThrow();
        assertSame(saved, saved.getAccount().getUser());
        assertSame(saved, saved.getProfile().getUser());
        assertSame(saved, saved.getEligibility().getUser());
        assertTrue(users.findByEmail("missing@example.org").isEmpty());
    }

    @Test
    void addImagePersistsOwnerAndRejectsMissingUrl() {
        Outcome outcome = new Outcome(listing(), "Moved boxes");
        outcome.addImage("demo.png");
        em.persistAndFlush(outcome);
        em.clear();
        Outcome saved = em.find(Outcome.class, outcome.getId());
        assertSame(saved, saved.getImages().get(0).getOutcome());
        saved.addImage(null);
        var failure = assertThrows(org.hibernate.exception.ConstraintViolationException.class, em::flush);
        assertEquals("23502", failure.getSQLState()); // NOT NULL violation
    }

    @Test
    void paymentAllowsRepeatedTransfersAndRejectsZero() {
        Job job = listing();
        var payer = job.getEmployer().getAccount();
        var payee = users.save(new User("Alice", "password", "alice@example.org")).getAccount();
        var first = em.persist(new Payment(job, BigDecimal.ONE, payer, payee));
        var second = em.persistAndFlush(new Payment(job, BigDecimal.TEN, payer, payee));
        assertNotEquals(first.getTransactionId(), second.getTransactionId());
        assertThrows(ConstraintViolationException.class,
                () -> em.persistAndFlush(new Payment(job, BigDecimal.ZERO, payer, payee)));
    }

    @Test
    void claimRequiresAStartTimeInTheFuture() {
        Job job = listing();
        var worker = users.save(new User("Alice", "password", "alice@example.org"));
        Instant start = job.getTime();
        assertEquals(0, jobs.claim(job.getId(), worker, start));
        assertEquals(0, jobs.claim(job.getId(), worker, start.plusSeconds(1)));
        assertEquals(1, jobs.claim(job.getId(), worker, start.minusSeconds(1)));
        assertEquals(JobStatus.IN_PROGRESS, jobs.findById(job.getId()).orElseThrow().statusAt(start));
    }

    private Job listing() {
        Job job = new Job(users.save(new User("Bob", "password", "bob@example.org")));
        Instant now = Instant.parse("2030-01-01T00:00:00Z");
        job.update("Help", BigDecimal.TEN, "Sydney", now.plusSeconds(90), "Boxes", now);
        return em.persist(job);
    }
}
