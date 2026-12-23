import { Component, Input, ViewChild } from '@angular/core';
import { Store } from '@ngrx/store';

import Job from 'src/models/job.model';
import JobStatusEnum from 'src/enums/job-status.enum';
import { JobService } from 'src/app/services/job.service';
import { UserSelectors } from 'src/app/store/selectors/user/user.selectors';
import { JobActions } from 'src/app/store/actions/job/job.actions';
import { JobDetailComponent } from 'src/app/components/standalone-components/job-card-modal/job-detail/job-detail.component';
import { JobImageComponent } from './job-image/job-image.component';
import { ModalComponent } from 'src/app/components/meta-components/modal/modal.component';

@Component({
  selector: 'jb-job-card-modal',
  templateUrl: './job-card-modal.component.html',
  styleUrls: ['./job-card-modal.component.css'],
})
export class JobCardModalComponent {
  @ViewChild(ModalComponent) jbModal: ModalComponent;
  @ViewChild(JobDetailComponent) jbJobDetail: JobDetailComponent;
  @ViewChild(JobImageComponent) jbJobPicture: JobImageComponent;

  @Input()
  public editMode: boolean = false;
  @Input()
  public viewOnlyMode: boolean = false;
  @Input()
  public job: Job;
  @Input()
  public submitFunction: Function | null = null;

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
      !this.editMode &&
      !this.viewOnlyMode &&
      !!user &&
      this.job?.available &&
      user.id !== this.job.employerId
    );
  }

  get canChangeStatus(): boolean {
    const user = this.user();
    return !!user && user.id === this.job?.employeeId;
  }

  async acceptJob(): Promise<void> {
    if (!this.canAccept || this.pending) return;
    this.pending = true;
    this.actionError = '';
    try {
      await this.jobService.acceptJob(this.job.id, this.user().id);
      this.close();
    } catch (error) {
      this.actionError = this.errorKey(error.status, 'accept');
    } finally {
      this.pending = false;
    }
  }

  async changeStatus(status: JobStatusEnum): Promise<void> {
    if (
      !this.canChangeStatus ||
      this.pending ||
      status === this.job.jobStatusEnum
    )
      return;
    this.pending = true;
    this.actionError = '';
    try {
      await this.jobService.setJobStatus(this.job.id, status);
    } catch (error) {
      this.actionError = this.errorKey(error.status, 'status');
    } finally {
      this.pending = false;
    }
  }

  private errorKey(code: number, action: 'accept' | 'status'): string {
    if (code === 401 || code === 403) return 'job-card-modal.error.session';
    if (code === 404 || code === 409) return 'job-card-modal.error.unavailable';
    return `job-card-modal.error.${action}`;
  }

  public onSubmit(): void {
    this.jbJobDetail.submit();
  }

  public onUploadImage(id: number): void {
    this.jbJobPicture.uploadImage(id);
    this.store.dispatch(JobActions.fetchJobs());
    this.close();
  }

  public show(): void {
    this.actionError = '';
    this.jbModal.show();
  }

  public close(): void {
    this.jbModal.close();
  }
}
