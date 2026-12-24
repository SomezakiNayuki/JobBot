import { createReducer, on } from '@ngrx/store';

import { UserActions } from 'src/app/features/auth/store/user.action';

import { JobActions } from './job.actions';
import { JobState } from './job.state';

const initialState: JobState = {
  errors: {},
  jobs: [],
  myPostedJobs: [],
  myCurrentJobs: [],
};

export const JobReducer = createReducer(
  initialState,
  on(JobActions.fetchFailed, (state, { list, message }) => ({
    ...state,
    errors: { ...state.errors, [list]: message },
  })),
  on(UserActions.clearUser, (state) => ({
    ...state,
    errors: { jobs: state.errors.jobs },
    myCurrentJobs: [],
    myPostedJobs: [],
  })),
  on(JobActions.jobStatusUpdated, (state, { jobId, status }) => ({
    ...state,
    myCurrentJobs: state.myCurrentJobs.map((job) =>
      job.id === jobId ? { ...job, status } : job
    ),
  })),
  on(JobActions.fetchJobsSuccess, (state, { jobs }) => ({
    ...state,
    errors: { ...state.errors, jobs: '' },
    jobs,
  })),
  on(JobActions.fetchMyPostedJobsSuccess, (state, { myPostedJobs }) => ({
    ...state,
    errors: { ...state.errors, myPostedJobs: '' },
    myPostedJobs,
  })),
  on(JobActions.fetchMyCurrentJobsSuccess, (state, { myCurrentJobs }) => ({
    ...state,
    errors: { ...state.errors, myCurrentJobs: '' },
    myCurrentJobs,
  }))
);
