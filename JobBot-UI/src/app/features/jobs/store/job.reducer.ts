import { createReducer, on } from '@ngrx/store';

import { UserActions } from 'src/app/features/auth/store/user.action';

import { JobActions } from './job.actions';
import { JobState } from './job.state';

const initialState: JobState = {
  jobs: [],
  myPostedJobs: [],
  myCurrentJobs: [],
};

export const JobReducer = createReducer(
  initialState,
  on(UserActions.clearUser, (state) => ({
    ...state,
    myCurrentJobs: [],
    myPostedJobs: [],
  })),
  on(JobActions.jobStatusUpdated, (state, { jobId, status }) => ({
    ...state,
    myCurrentJobs: state.myCurrentJobs.map((job) =>
      job.id === jobId ? { ...job, jobStatusEnum: status } : job
    ),
  })),
  on(JobActions.fetchJobsSuccess, (state, { jobs }) => ({
    ...state,
    jobs,
  })),
  on(JobActions.fetchMyPostedJobsSuccess, (state, { myPostedJobs }) => ({
    ...state,
    myPostedJobs: myPostedJobs,
  })),
  on(JobActions.fetchMyCurrentJobsSuccess, (state, { myCurrentJobs }) => ({
    ...state,
    myCurrentJobs: myCurrentJobs,
  }))
);
