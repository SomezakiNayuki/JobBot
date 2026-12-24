import { UserActions } from 'src/app/features/auth/store/user.action';
import JobStatusEnum from 'src/enums/job-status.enum';
import { makeJob } from '../testing/job.fixture';
import { JobActions } from './job.actions';
import { JobReducer } from './job.reducer';

describe('JobReducer', () => {
  const job = makeJob();
  const state = {
    errors: { jobs: '', myPostedJobs: '', myCurrentJobs: '' },
    jobs: [job],
    myCurrentJobs: [job],
    myPostedJobs: [job],
  };
  const status = JobStatusEnum.COMPLETED;

  const replacement = makeJob({ id: 8 });

  describe('fetchJobsSuccess', () => {
    it('replaces only the dashboard list', () => {
      const action = JobActions.fetchJobsSuccess({ jobs: [replacement] });
      const next = JobReducer(state, action);

      expect(next).toEqual({ ...state, jobs: [replacement] });
    });

    it('clears stale results when the response is empty', () => {
      const action = JobActions.fetchJobsSuccess({ jobs: [] });
      const next = JobReducer(state, action);

      expect(next).toEqual({ ...state, jobs: [] });
    });
  });

  describe('fetchMyPostedJobsSuccess', () => {
    it('replaces only the posted jobs list', () => {
      const action = JobActions.fetchMyPostedJobsSuccess({
        myPostedJobs: [replacement],
      });
      const next = JobReducer(state, action);

      expect(next).toEqual({ ...state, myPostedJobs: [replacement] });
    });

    it('clears stale results when the response is empty', () => {
      const action = JobActions.fetchMyPostedJobsSuccess({ myPostedJobs: [] });
      const next = JobReducer(state, action);

      expect(next).toEqual({ ...state, myPostedJobs: [] });
    });
  });

  describe('fetchMyCurrentJobsSuccess', () => {
    it('replaces only the current jobs list', () => {
      const action = JobActions.fetchMyCurrentJobsSuccess({
        myCurrentJobs: [replacement],
      });
      const next = JobReducer(state, action);

      expect(next).toEqual({ ...state, myCurrentJobs: [replacement] });
    });

    it('clears stale results when the response is empty', () => {
      const action = JobActions.fetchMyCurrentJobsSuccess({
        myCurrentJobs: [],
      });
      const next = JobReducer(state, action);

      expect(next).toEqual({ ...state, myCurrentJobs: [] });
    });
  });

  describe('jobStatusUpdated', () => {
    it('updates the matching job without changing the original record', () => {
      const next = JobReducer(
        state,
        JobActions.jobStatusUpdated({ jobId: job.id, status })
      );

      expect(next.myCurrentJobs[0].status).toBe(status);
      expect(job.status).toBe(JobStatusEnum.POSTING);
    });

    it('leaves the list unchanged for an unknown job', () => {
      const next = JobReducer(
        state,
        JobActions.jobStatusUpdated({ jobId: 99, status })
      );

      expect(next.myCurrentJobs).toEqual(state.myCurrentJobs);
    });
  });

  it('clears private lists on logout and preserves the dashboard', () => {
    const next = JobReducer(state, UserActions.clearUser());

    expect(next.myCurrentJobs).toEqual([]);
    expect(next.myPostedJobs).toEqual([]);
    expect(next.jobs).toEqual([job]);
  });
});
