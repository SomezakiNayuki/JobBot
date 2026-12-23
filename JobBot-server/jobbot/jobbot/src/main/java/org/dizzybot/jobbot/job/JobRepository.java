package org.dizzybot.jobbot.job;

import jakarta.persistence.LockModeType;
import org.dizzybot.jobbot.user.User;
import org.springframework.data.jpa.repository.*;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findAllByOrderByIdDesc();
    List<Job> findByEmployer_IdOrderByIdDesc(Long userId);
    List<Job> findByEmployee_IdOrderByIdDesc(Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select j from Job j where j.id = :id")
    Optional<Job> lockById(Long id);

    // Recheck the claim conditions in one write, including when another worker wins the race.
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update Job j set j.employee = :worker, j.status = org.dizzybot.jobbot.job.JobStatus.IN_PROGRESS
            where j.id = :id and j.employee is null and j.employer <> :worker
              and j.status = org.dizzybot.jobbot.job.JobStatus.POSTING and j.expiresAt > :now
            """)
    int claim(Long id, User worker, Instant now);
}
