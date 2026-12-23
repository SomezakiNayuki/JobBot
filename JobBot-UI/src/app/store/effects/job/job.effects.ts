import { Injectable } from '@angular/core';
import { createEffect, ofType, Actions } from '@ngrx/effects';
import { switchMap, map, from, takeUntil } from 'rxjs';
import { UserActions } from 'src/app/store/actions/user/user.action';

import { JobActions } from 'src/app/store/actions/job/job.actions';
import { JobService } from 'src/app/services/job.service';

@Injectable()
export class JobEffects {
  fetchJobs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(JobActions.fetchJobs),
      switchMap(() =>
        from(this.jobService.getJobs()).pipe(
          map((jobs) =>
            JobActions.fetchJobsSuccess({
              jobs: {
                leftColumn: jobs.filter((_, index) => index % 2 == 0),
                rightColumn: jobs.filter((_, index) => index % 2 !== 0),
              },
            })
          )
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
          )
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
          )
        )
      )
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly jobService: JobService
  ) {}
}
