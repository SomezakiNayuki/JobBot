import { Component, EventEmitter, Input, Output } from '@angular/core';

import { JobSummaryComponent } from 'src/app/features/jobs/components/job-summary/job-summary.component';
import { JobThumbnailComponent } from 'src/app/features/jobs/components/job-thumbnail/job-thumbnail.component';
import Job from 'src/models/job.model';

@Component({
  standalone: true,
  imports: [JobSummaryComponent, JobThumbnailComponent],
  selector: 'jb-job-card',
  templateUrl: './job-card.component.html',
  styleUrls: ['./job-card.component.css'],
})
export class JobCardComponent {
  @Input({ required: true }) job: Job;
  @Output() readonly open = new EventEmitter<void>();
}
