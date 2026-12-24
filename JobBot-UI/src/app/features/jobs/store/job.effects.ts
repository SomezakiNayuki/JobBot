import { Injectable } from '@angular/core';
import { createEffect, ofType, Actions } from '@ngrx/effects';
import { catchError, EMPTY, switchMap, map, from, takeUntil } from 'rxjs';

import { UserActions } from 'src/app/features/auth/store/user.action';
import { JobService } from 'src/app/features/jobs/data-access/job.service';

import { JobActions } from './job.actions';

@Injectable()
export class JobEffects {
  fetchJobs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(JobActions.fetchJobs),
      switchMap(() =>
        from(this.jobService.getJobs()).pipe(
          map((jobs) => JobActions.fetchJobsSuccess({ jobs })),
          catchError(() => EMPTY)
        )
      )
    )
  );

  fetchMyPostedJobs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(JobActions.fetchMyPostedJobs),
      switchMap(({ userId }) =>
        from(this.jobService.getPostedJobsByUserId(userId)).pipe(
          takeUntil(this.actions$.pipe(ofType(UserActions.clearUser))),
          map((myPostedJobs) =>
            JobActions.fetchMyPostedJobsSuccess({ myPostedJobs })
          ),
          catchError(() => EMPTY)
        )
      )
    )
  );

  fetchMyCurrentJobs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(JobActions.fetchMyCurrentJobs),
      switchMap(({ userId }) =>
        from(this.jobService.getCurrentJobsByUserId(userId)).pipe(
          takeUntil(this.actions$.pipe(ofType(UserActions.clearUser))),
          map((myCurrentJobs) =>
            JobActions.fetchMyCurrentJobsSuccess({ myCurrentJobs })
          ),
          catchError(() => EMPTY)
        )
      )
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly jobService: JobService
  ) {}
}
