import UserState from 'src/app/features/auth/store/user.state';
import { JobState } from 'src/app/features/jobs/store/job.state';

export interface AppState {
  jobs: JobState;
  user: UserState;
}
