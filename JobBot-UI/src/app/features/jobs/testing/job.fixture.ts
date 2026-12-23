import JobStatusEnum from 'src/enums/job-status.enum';
import { JobDraft } from 'src/models/job-draft.model';
import Job from 'src/models/job.model';
import Time from 'src/models/time.model';

export const jobDraft: JobDraft = {
  title: 'Walk the dog',
  description: 'One hour in the park',
  location: 'Sydney',
  pay: 50,
  date: '2027-06-01',
  time: '14:30',
};

export function makeJob(overrides: Partial<Job> = {}): Job {
  const { title, pay, location, description } = jobDraft;
  return Object.assign(
    new Job(),
    {
      title,
      pay,
      location,
      description,
      id: 7,
      employerId: 1,
      employeeId: null,
      available: true,
      jobStatusEnum: JobStatusEnum.POSTING,
      time: new Time([2027, 6, 1, 14, 30]),
    },
    overrides
  );
}
