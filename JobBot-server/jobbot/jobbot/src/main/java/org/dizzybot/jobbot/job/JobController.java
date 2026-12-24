package org.dizzybot.jobbot.job;

import lombok.RequiredArgsConstructor;
import org.dizzybot.jobbot.api.JobsApi;
import org.dizzybot.jobbot.api.model.JobInput;
import org.dizzybot.jobbot.api.model.JobView;
import org.dizzybot.jobbot.api.model.StatusChange;
import org.dizzybot.jobbot.common.security.UserSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequiredArgsConstructor
public class JobController implements JobsApi {
    private final JobService jobs;
    private final UserSession session;

    @Override
    public ResponseEntity<JobView> postJob(JobInput input) {
        JobView job = jobs.post(session.requireUserId(), input);
        return ResponseEntity.created(URI.create("/api/jobs/" + job.getId())).body(job);
    }

    @Override
    public ResponseEntity<JobView> getJob(Long id) {
        return ResponseEntity.ok(jobs.get(id));
    }

    @Override
    public ResponseEntity<List<JobView>> listJobs() {
        return ResponseEntity.ok(jobs.list());
    }

    @Override
    public ResponseEntity<List<JobView>> postedJobs(Long userId) {
        return ResponseEntity.ok(jobs.posted(userId));
    }

    @Override
    public ResponseEntity<List<JobView>> acceptedJobs(Long userId) {
        return ResponseEntity.ok(jobs.accepted(userId));
    }

    @Override
    public ResponseEntity<JobView> replaceJob(Long id, JobInput input) {
        return ResponseEntity.ok(jobs.replace(id, session.requireUserId(), input));
    }

    @Override
    public ResponseEntity<Void> deleteJob(Long id) {
        jobs.delete(id, session.requireUserId());
        return ResponseEntity.noContent().build();
    }

    @Override
    public ResponseEntity<JobView> acceptJob(Long id) {
        return ResponseEntity.ok(jobs.accept(id, session.requireUserId()));
    }

    @Override
    public ResponseEntity<JobView> changeStatus(Long id, StatusChange input) {
        return ResponseEntity.ok(jobs.changeStatus(id, session.requireUserId(),
                JobStatus.valueOf(input.getStatus().name())));
    }
}
