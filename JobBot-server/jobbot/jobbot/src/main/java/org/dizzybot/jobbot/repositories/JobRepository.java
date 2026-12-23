package org.dizzybot.jobbot.repositories;

import org.dizzybot.jobbot.entities.Job;
import org.dizzybot.jobbot.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Integer> {

    Job findById(Long id);

    List<Job> findByEmployee_Id(Long userId);

    // Only one worker can claim a listing, even when two requests arrive together.
    @Modifying
    @Query("""
            update Job j set j.employee = :worker, j.jobStatusEnum = org.dizzybot.jobbot.enums.JobStatusEnum.IN_PROGRESS
            where j.id = :jobId and j.employee is null and j.employer <> :worker
            and (j.jobStatusEnum is null or j.jobStatusEnum = org.dizzybot.jobbot.enums.JobStatusEnum.POSTING)
            """)
    int acceptJob(Long jobId, User worker);

}
