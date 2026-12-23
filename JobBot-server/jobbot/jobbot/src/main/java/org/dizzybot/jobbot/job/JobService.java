package org.dizzybot.jobbot.job;

import lombok.RequiredArgsConstructor;
import org.dizzybot.jobbot.api.model.JobInput;
import org.dizzybot.jobbot.api.model.JobView;
import org.dizzybot.jobbot.user.User;
import org.dizzybot.jobbot.user.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.List;

import static org.dizzybot.jobbot.common.exception.ErrorCode.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class JobService {
    private final JobRepository jobs;
    private final JobMapper mapper;
    private final UserService users;
    private final Clock clock;

    public Job require(Long id) {
        return jobs.findById(id).orElseThrow(JOB_NOT_FOUND::exception);
    }

    public JobView get(Long id) {
        return mapper.toView(require(id), clock.instant());
    }

    public List<JobView> list() {
        return mapper.toViews(jobs.findAllByOrderByIdDesc(), clock.instant());
    }

    public List<JobView> posted(Long userId) {
        users.require(userId);
        return mapper.toViews(jobs.findByEmployer_IdOrderByIdDesc(userId), clock.instant());
    }

    public List<JobView> accepted(Long userId) {
        users.require(userId);
        return mapper.toViews(jobs.findByEmployee_IdOrderByIdDesc(userId), clock.instant());
    }

    @Transactional
    public JobView post(Long userId, JobInput input) {
        Job job = new Job(users.require(userId));
        apply(job, input);
        return mapper.toView(jobs.save(job), clock.instant());
    }

    @Transactional
    public JobView replace(Long id, Long userId, JobInput input) {
        Job job = lockEditable(id, userId);
        apply(job, input);
        return mapper.toView(job, clock.instant());
    }

    private void apply(Job job, JobInput input) {
        job.update(input.getTitle(), input.getPay(), input.getLocation(), input.getTime().toInstant(),
                input.getExpiresAt() == null ? null : input.getExpiresAt().toInstant(),
                input.getDescription(), clock.instant());
    }

    @Transactional
    public void delete(Long id, Long userId) {
        Job job = lock(id);
        job.requireOwner(userId);
        if (job.getEmployee() != null) throw JOB_UNAVAILABLE.exception();
        jobs.delete(job);
    }

    @Transactional
    public JobView accept(Long id, Long userId) {
        Job job = require(id);
        if (job.getEmployer().getId().equals(userId)) throw OWN_JOB.exception();
        User worker = users.require(userId);
        if (!worker.getEligibility().isEligibleToWork()) throw NOT_ELIGIBLE.exception();
        if (jobs.claim(id, worker, clock.instant()) != 1) throw JOB_UNAVAILABLE.exception();
        return get(id);
    }

    @Transactional
    public JobView changeStatus(Long id, Long userId, JobStatus next) {
        Job job = lock(id);
        job.changeStatus(userId, next);
        return mapper.toView(job, clock.instant());
    }

    Job lockEditable(Long id, Long userId) {
        Job job = lock(id);
        job.requireEditable(userId, clock.instant());
        return job;
    }

    private Job lock(Long id) {
        return jobs.lockById(id).orElseThrow(JOB_NOT_FOUND::exception);
    }
}
