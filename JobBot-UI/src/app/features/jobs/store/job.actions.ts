import { createAction, props } from '@ngrx/store';

import JobStatusEnum from 'src/enums/job-status.enum';
import Job from 'src/models/job.model';

import { JobList } from './job.state';

const fetchFailed = createAction(
  '[job][fetch][failed]',
  props<{ list: JobList; message: string }>()
);

const fetchJobs = createAction('[job][fetch]');

const fetchJobsSuccess = createAction(
  '[job][fetch][success]',
  props<{ jobs: Job[] }>()
);

const fetchMyPostedJobs = createAction(
  '[job][fetchMyPostedJobs]',
  props<{ userId: number }>()
);

const fetchMyPostedJobsSuccess = createAction(
  '[job][fetchMyPostedJobs][success]',
  props<{ myPostedJobs: Job[] }>()
);

const fetchMyCurrentJobs = createAction(
  '[job][fetchMyCurrentJobs]',
  props<{ userId: number }>()
);

const fetchMyCurrentJobsSuccess = createAction(
  '[job][fetchMyCurrentJobs][success]',
  props<{ myCurrentJobs: Job[] }>()
);

const jobStatusUpdated = createAction(
  '[job][statusUpdated]',
  props<{ jobId: number; status: JobStatusEnum }>()
);

export const JobActions = {
  fetchFailed,
  jobStatusUpdated,
  fetchJobs,
  fetchJobsSuccess,
  fetchMyPostedJobs,
  fetchMyPostedJobsSuccess,
  fetchMyCurrentJobs,
  fetchMyCurrentJobsSuccess,
};
