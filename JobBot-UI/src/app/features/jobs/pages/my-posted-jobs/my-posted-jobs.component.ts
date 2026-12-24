import { NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';

import { UserSelectors } from 'src/app/features/auth/store/user.selectors';
import { JobListComponent } from 'src/app/features/jobs/components/job-list/job-list.component';
import { JobService } from 'src/app/features/jobs/data-access/job.service';
import { JobDetailsDialogComponent } from 'src/app/features/jobs/dialogs/job-details-dialog/job-details-dialog.component';
import { JobEditorDialogComponent } from 'src/app/features/jobs/dialogs/job-editor-dialog/job-editor-dialog.component';
import { PostedJobOptionsComponent } from 'src/app/features/jobs/pages/my-posted-jobs/posted-job-options/posted-job-options.component';
import { jobDialogError } from 'src/app/features/jobs/dialogs/job-dialog-error';
import { JobActions } from 'src/app/features/jobs/store/job.actions';
import { JobSelectors } from 'src/app/features/jobs/store/job.selectors';

@Component({
  standalone: true,
  imports: [
    NgIf,
    JobListComponent,
    JobDetailsDialogComponent,
    JobEditorDialogComponent,
    PostedJobOptionsComponent,
  ],
  selector: 'jb-my-posted-jobs',
  templateUrl: './my-posted-jobs.component.html',
})
export class MyPostedJobsComponent {
  readonly user = this.store.selectSignal(UserSelectors.user);
  readonly errors = this.store.selectSignal(JobSelectors.errors);
  readonly jobs = this.store.selectSignal(JobSelectors.myPostedJobs);

  constructor(
    private readonly store: Store,
    private readonly jobService: JobService
  ) {
    this.store
      .select(UserSelectors.user)
      .pipe(takeUntilDestroyed())
      .subscribe((user) => {
        if (user)
          this.store.dispatch(
            JobActions.fetchMyPostedJobs({ userId: user.id })
          );
      });
  }

  deleteError = '';

  async deleteJob(id: number): Promise<void> {
    this.deleteError = '';
    try {
      await this.jobService.deleteJob(id);
    } catch (error) {
      this.deleteError = jobDialogError(error, 'delete');
    }
  }
}
