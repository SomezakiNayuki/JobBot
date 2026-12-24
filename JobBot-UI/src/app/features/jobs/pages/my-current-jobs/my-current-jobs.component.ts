import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';

import { UserSelectors } from 'src/app/features/auth/store/user.selectors';
import { JobListComponent } from 'src/app/features/jobs/components/job-list/job-list.component';
import { JobDetailsDialogComponent } from 'src/app/features/jobs/dialogs/job-details-dialog/job-details-dialog.component';
import { JobActions } from 'src/app/features/jobs/store/job.actions';
import { JobSelectors } from 'src/app/features/jobs/store/job.selectors';

@Component({
  standalone: true,
  imports: [JobListComponent, JobDetailsDialogComponent],
  selector: 'jb-my-current-jobs',
  templateUrl: './my-current-jobs.component.html',
})
export class MyCurrentJobsComponent {
  readonly errors = this.store.selectSignal(JobSelectors.errors);
  readonly jobs = this.store.selectSignal(JobSelectors.myCurrentJobs);

  constructor(private readonly store: Store) {
    this.store
      .select(UserSelectors.user)
      .pipe(takeUntilDestroyed())
      .subscribe((user) => {
        if (user)
          this.store.dispatch(
            JobActions.fetchMyCurrentJobs({ userId: user.id })
          );
      });
  }
}
