package org.dizzybot.jobbot.repositories;

import org.dizzybot.jobbot.entities.JobComment;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface JobCommentRepository extends JpaRepository<JobComment, Long> {
    @EntityGraph(attributePaths = {"author", "replyToUser"})
    List<JobComment> findByJobIdOrderByIdAsc(Long jobId);

    Optional<JobComment> findByJobIdAndId(Long jobId, Long id);

    boolean existsByJobIdAndAuthorId(Long jobId, Long authorId);
}
