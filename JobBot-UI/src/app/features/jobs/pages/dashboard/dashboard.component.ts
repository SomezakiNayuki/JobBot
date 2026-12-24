import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { map } from 'rxjs';

import { TranslateModule } from '@ngx-translate/core';

import { PromptComponent } from 'src/app/shared/ui/prompt/prompt.component';
import { JobCardComponent } from 'src/app/features/jobs/components/job-card/job-card.component';
import { JobDetailsDialogComponent } from 'src/app/features/jobs/dialogs/job-details-dialog/job-details-dialog.component';
import { JobActions } from 'src/app/features/jobs/store/job.actions';
import { JobSelectors } from 'src/app/features/jobs/store/job.selectors';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    PromptComponent,
    JobCardComponent,
    JobDetailsDialogComponent,
  ],
  selector: 'jb-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  readonly errors = this.store.selectSignal(JobSelectors.errors);
  readonly jobs$ = this.store.select(JobSelectors.jobs).pipe(
    map((jobs) => ({
      leftColumn: jobs.filter((_, i) => i % 2 === 0),
      rightColumn: jobs.filter((_, i) => i % 2 !== 0),
    }))
  );

  constructor(private readonly store: Store) {}

  ngOnInit(): void {
    this.store.dispatch(JobActions.fetchJobs());
  }
}
