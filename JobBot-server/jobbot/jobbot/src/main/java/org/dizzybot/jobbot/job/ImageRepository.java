package org.dizzybot.jobbot.job;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

interface ImageRepository extends JpaRepository<JobImage, Long> {
    List<JobImage> findByJobIdOrderByIdAsc(Long jobId);
    long deleteByJobIdAndId(Long jobId, Long id);
}
