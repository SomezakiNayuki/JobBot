import { ActionReducerMap } from '@ngrx/store';

import { UserReducer } from 'src/app/features/auth/store/user.reducer';
import { JobReducer } from 'src/app/features/jobs/store/job.reducer';

import { AppState } from './app.state';

export const reducers: ActionReducerMap<AppState> = {
  jobs: JobReducer,
  user: UserReducer,
};
