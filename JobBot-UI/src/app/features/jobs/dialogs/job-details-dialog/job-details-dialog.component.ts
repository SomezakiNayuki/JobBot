import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';

import { UserSelectors } from 'src/app/features/auth/store/user.selectors';
import { JobCommentComponent } from 'src/app/features/jobs/components/job-comment/job-comment.component';
import { JobDetailComponent } from 'src/app/features/jobs/components/job-detail/job-detail.component';
import { JobGalleryComponent } from 'src/app/features/jobs/components/job-gallery/job-gallery.component';
import { ModalComponent } from 'src/app/shared/ui/modal/modal.component';
import JobStatusEnum from 'src/enums/job-status.enum';
import Job from 'src/models/job.model';

import { JobService } from '../../data-access/job.service';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    JobCommentComponent,
    JobDetailComponent,
    JobGalleryComponent,
    ModalComponent,
  ],
  selector: 'jb-job-details-dialog',
  templateUrl: './job-details-dialog.component.html',
  styleUrls: ['../job-dialog.css'],
})
export class JobDetailsDialogComponent {
  @ViewChild(ModalComponent) private modal: ModalComponent;
  @Input() allowAccept = false;
  @Input() showStatus = true;
  job: Job;
  readonly user = this.store.selectSignal(UserSelectors.user);
  pending = false;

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
    return !!this.user();
  }

  show(job: Job): void {
    this.job = job;
    this.modal.show();
  }

  async acceptJob(): Promise<void> {
    if (!this.canAccept || this.pending) return;
    this.pending = true;
    try {
      await this.jobService.acceptJob(this.job.id);
      this.modal.close();
    } catch {
      // Keep the dialog open if the job was not accepted.
    } finally {
      this.pending = false;
    }
  }

  async changeStatus(status: JobStatusEnum): Promise<void> {
    if (!this.canChangeStatus || this.pending || status === this.job.status)
      return;
    this.pending = true;
    try {
      const savedStatus = await this.jobService.setJobStatus(
        this.job.id,
        status
      );
      this.job = { ...this.job, status: savedStatus };
    } catch {
      // Keep the last saved status.
    } finally {
      this.pending = false;
    }
  }
}
