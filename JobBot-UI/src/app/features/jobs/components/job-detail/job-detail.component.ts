import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { JobSummaryComponent } from 'src/app/features/jobs/components/job-summary/job-summary.component';
import JobStatusEnum from 'src/enums/job-status.enum';
import Job from 'src/models/job.model';

@Component({
  standalone: true,
  imports: [CommonModule, TranslateModule, JobSummaryComponent],
  selector: 'jb-job-detail',
  templateUrl: './job-detail.component.html',
  styleUrls: ['./job-detail.component.css'],
})
export class JobDetailComponent {
  @Input({ required: true }) job: Job;
  @Input() showStatus = false;
  @Input() canChangeStatus = false;
  @Input() pending = false;
  @Output() readonly statusChange = new EventEmitter<JobStatusEnum>();
  isStatusDropdownOpen = false;
  readonly statuses = [
    JobStatusEnum.IN_PROGRESS,
    JobStatusEnum.DELAYED,
    JobStatusEnum.COMPLETED,
  ];

  readonly statusColor: Record<JobStatusEnum, string> = {
    TO_POST: 'navy',
    POSTING: 'navy',
    EXPIRED: 'red',
    IN_PROGRESS: 'navy',
    DELAYED: 'red',
    COMPLETED: 'green',
  };

  get currentStatus(): JobStatusEnum {
    return this.job?.jobStatusEnum ?? JobStatusEnum.POSTING;
  }

  public toggleStatusDropdown(): void {
    if (!this.canChangeStatus || this.pending) return;
    this.isStatusDropdownOpen = !this.isStatusDropdownOpen;
  }

  public selectStatus(status: JobStatusEnum): void {
    if (!this.canChangeStatus || this.pending) return;
    this.isStatusDropdownOpen = false;
    this.statusChange.emit(status);
  }
}
