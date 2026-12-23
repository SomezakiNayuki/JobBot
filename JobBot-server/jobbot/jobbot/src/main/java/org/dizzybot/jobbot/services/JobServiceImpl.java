package org.dizzybot.jobbot.services;

import org.dizzybot.jobbot.entities.Job;
import org.dizzybot.jobbot.entities.User;
import org.dizzybot.jobbot.repositories.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(propagation = Propagation.SUPPORTS)
public class JobServiceImpl implements JobService {

    @Autowired
    private JobRepository jobRepository;

    @Transactional(propagation = Propagation.REQUIRED)
    public Job saveJob(Job job) {
        return jobRepository.save(job);
    }

    public List<Job> getAllJob() {
        return jobRepository.findAll();
    }

    public Job findById(Long id) {
        return jobRepository.findById(id);
    }

    public void deleteJob(Long id) {
        Job job = jobRepository.findById(id);
        jobRepository.delete(job);
    }

    @Transactional
    public boolean acceptJob(Long jobId, User worker) {
        return jobRepository.acceptJob(jobId, worker) == 1;
    }

    public List<Job> getAcceptedJobs(Long userId) {
        return jobRepository.findByEmployee_Id(userId);
    }

}
