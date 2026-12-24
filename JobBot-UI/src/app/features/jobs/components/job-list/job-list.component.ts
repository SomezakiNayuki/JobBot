import { CommonModule } from '@angular/common';
import {
  Component,
  ContentChild,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  TemplateRef,
} from '@angular/core';

import { TranslateModule } from '@ngx-translate/core';

import { PromptComponent } from 'src/app/shared/ui/prompt/prompt.component';
import { JobCardComponent } from 'src/app/features/jobs/components/job-card/job-card.component';
import { JobsFilterComponent } from 'src/app/features/jobs/components/jobs-filter/jobs-filter.component';
import { filterJobs, JobFilters } from 'src/app/features/jobs/job-filter';
import {
  calculateTimeDifferenceInDays,
  dateToTime,
} from 'src/app/shared/utils/time.util';
import Job from 'src/models/job.model';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    PromptComponent,
    JobCardComponent,
    JobsFilterComponent,
  ],
  selector: 'jb-job-list',
  templateUrl: './job-list.component.html',
  styleUrls: ['./job-list.component.css'],
})
export class JobListComponent implements OnChanges {
  @Input({ required: true }) jobs: Job[];
  @Input() error = '';
  @Input() deadlineLabel = 'Due in';
  @Output() readonly open = new EventEmitter<Job>();
  @ContentChild('actions') actions?: TemplateRef<{ $implicit: Job }>;
  rows: { job: Job; days: number }[] = [];
  private filters: JobFilters = {};

  ngOnChanges(): void {
    this.applyFilters(this.filters);
  }

  applyFilters(filters: JobFilters): void {
    this.filters = filters;
    const now = dateToTime(new Date());
    this.rows = filterJobs(this.jobs, filters).map((job) => ({
      job,
      days: calculateTimeDifferenceInDays(job.time, now),
    }));
  }

  trackJob(_: number, row: { job: Job }): number {
    return row.job.id;
  }
}
