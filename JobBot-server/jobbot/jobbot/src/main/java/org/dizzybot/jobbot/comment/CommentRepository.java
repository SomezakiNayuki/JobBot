package org.dizzybot.jobbot.comment;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

interface CommentRepository extends JpaRepository<JobComment, Long> {
    @EntityGraph(attributePaths = {"author", "replyToUser"})
    List<JobComment> findByJobIdOrderByIdAsc(Long jobId);

    Optional<JobComment> findByJobIdAndId(Long jobId, Long id);

    boolean existsByJobIdAndAuthorId(Long jobId, Long authorId);
}
