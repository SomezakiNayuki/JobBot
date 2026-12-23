import { makeJob } from 'src/app/features/jobs/testing/job.fixture';

import { filterJobs } from './job-filter';

describe('filterJobs', () => {
  const local = makeJob();
  const remote = makeJob({ id: 8, pay: 150, location: 'Perth' });
  const jobs = [local, remote];

  it('matches location text and both pay limits together', () => {
    expect(
      filterJobs(jobs, { location: 'syd', minPay: 0, maxPay: 50 })
    ).toEqual([local]);
  });

  it('returns no jobs when different jobs satisfy different criteria', () => {
    expect(filterJobs(jobs, { location: 'Sydney', minPay: 100 })).toEqual([]);
  });

  it('includes the boundary with either date supplied alone', () => {
    expect(filterJobs(jobs, { from: '2027-06-01' })).toEqual(jobs);
    expect(filterJobs(jobs, { to: '2027-06-01' })).toEqual(jobs);
  });

  it('excludes jobs outside the date range', () => {
    expect(filterJobs(jobs, { from: '2027-06-02' })).toEqual([]);
    expect(filterJobs(jobs, { to: '2027-05-31' })).toEqual([]);
  });
});
