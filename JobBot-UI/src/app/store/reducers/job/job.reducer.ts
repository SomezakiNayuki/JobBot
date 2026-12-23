import { createReducer, on } from '@ngrx/store';

import { JobActions } from 'src/app/store/actions/job/job.actions';
import { UserActions } from 'src/app/store/actions/user/user.action';
import { JobState } from 'src/app/store/states/job/job.state';
import DashboardJobs from 'src/common-types/dashboard-jobs.type';

const initialState: JobState = {
  jobs: new DashboardJobs(),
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
  on(JobActions.fetchJobs, (state) => ({ ...state })),
  on(JobActions.fetchJobsSuccess, (state, { jobs }) => ({
    ...state,
    jobs: {
      leftColumn: jobs.leftColumn,
      rightColumn: jobs.rightColumn,
    },
  })),
  on(JobActions.fetchMyPostedJobs, (state) => ({ ...state })),
  on(JobActions.fetchMyPostedJobsSuccess, (state, { myPostedJobs }) => ({
    ...state,
    myPostedJobs: myPostedJobs,
  })),
  on(JobActions.fetchMyCurrentJobs, (state) => ({ ...state })),
  on(JobActions.fetchMyCurrentJobsSuccess, (state, { myCurrentJobs }) => ({
    ...state,
    myCurrentJobs: myCurrentJobs,
  }))
);
