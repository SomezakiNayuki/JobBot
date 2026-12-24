import Job from 'src/models/job.model';

export type JobList = 'jobs' | 'myPostedJobs' | 'myCurrentJobs';

export interface JobState {
  errors: Partial<Record<JobList, string>>;
  jobs: Job[];
  myPostedJobs: Job[];
  myCurrentJobs: Job[];
}
