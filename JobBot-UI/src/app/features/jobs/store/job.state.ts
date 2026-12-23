import Job from 'src/models/job.model';

export interface JobState {
  jobs: Job[];
  myPostedJobs: Job[];
  myCurrentJobs: Job[];
}
