package org.dizzybot.jobbot.services;

import org.dizzybot.jobbot.entities.Job;
import org.dizzybot.jobbot.entities.User;

import java.util.List;

public interface JobService {

    public Job saveJob(Job job);

    public List<Job> getAllJob();

    public Job findById(Long id);

    public void deleteJob(Long id);

    boolean acceptJob(Long jobId, User worker);

    List<Job> getAcceptedJobs(Long userId);

}
