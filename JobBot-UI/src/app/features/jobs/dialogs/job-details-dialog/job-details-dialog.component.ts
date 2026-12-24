import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';

import { UserSelectors } from 'src/app/features/auth/store/user.selectors';
import { JobCommentComponent } from 'src/app/features/jobs/components/job-comment/job-comment.component';
import { JobDetailComponent } from 'src/app/features/jobs/components/job-detail/job-detail.component';
import { JobGalleryComponent } from 'src/app/features/jobs/components/job-gallery/job-gallery.component';
import { ModalComponent } from 'src/app/shared/ui/modal/modal.component';
import { PromptComponent } from 'src/app/shared/ui/prompt/prompt.component';
import JobStatusEnum from 'src/enums/job-status.enum';
import Job from 'src/models/job.model';

import { JobService } from '../../data-access/job.service';
import { jobDialogError } from '../job-dialog-error';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    JobCommentComponent,
    JobDetailComponent,
    JobGalleryComponent,
    ModalComponent,
    PromptComponent,
  ],
  selector: 'jb-job-details-dialog',
  templateUrl: './job-details-dialog.component.html',
  styleUrls: ['../job-dialog.css'],
})
export class JobDetailsDialogComponent {
  @ViewChild(ModalComponent) private modal: ModalComponent;
  @Input() allowAccept = false;
  @Input() statusMode: 'hidden' | 'readonly' | 'editable' = 'hidden';
  job: Job;
  readonly user = this.store.selectSignal(UserSelectors.user);
  pending = false;
  actionError = '';

  constructor(
    private readonly store: Store,
    private readonly jobService: JobService
  ) {}

  get canAccept(): boolean {
    const user = this.user();
    return (
      this.allowAccept &&
      !!user &&
      this.job?.available &&
      user.id !== this.job.employerId
    );
  }

  get canChangeStatus(): boolean {
    const user = this.user();
    return (
      this.statusMode === 'editable' &&
      !!user &&
      user.id === this.job?.employeeId &&
      (this.job.status === JobStatusEnum.IN_PROGRESS ||
        this.job.status === JobStatusEnum.DELAYED)
    );
  }

  show(job: Job): void {
    this.job = job;
    this.actionError = '';
    this.modal.show();
  }

  async acceptJob(): Promise<void> {
    if (!this.canAccept || this.pending) return;
    this.pending = true;
    this.actionError = '';
    try {
      await this.jobService.acceptJob(this.job.id);
      this.modal.close();
    } catch (error) {
      this.actionError = jobDialogError(error, 'accept');
    } finally {
      this.pending = false;
    }
  }

  async changeStatus(status: JobStatusEnum): Promise<void> {
    if (!this.canChangeStatus || this.pending || status === this.job.status)
      return;
    this.pending = true;
    this.actionError = '';
    try {
      const savedStatus = await this.jobService.setJobStatus(
        this.job.id,
        status
      );
      this.job = { ...this.job, status: savedStatus };
    } catch (error) {
      this.actionError = jobDialogError(error, 'status');
    } finally {
      this.pending = false;
    }
  }
}
