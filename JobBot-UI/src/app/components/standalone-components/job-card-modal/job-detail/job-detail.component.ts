import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewEncapsulation,
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import Job from 'src/models/job.model';
import JobStatusEnum from 'src/enums/job-status.enum';

@Component({
  selector: 'jb-job-detail',
  templateUrl: './job-detail.component.html',
  styleUrls: ['./job-detail.component.css'],
  encapsulation: ViewEncapsulation.None,
})
export class JobDetailComponent implements OnInit {
  @Input()
  public editMode: boolean = false;
  @Input()
  public jobCardMode: boolean = false;
  @Input()
  public job: Job;
  @Input()
  public submitFunction: Function | null = null;

  @Input() canChangeStatus = false;
  @Input() pending = false;
  @Input() actionError = '';
  @Output() statusChange = new EventEmitter<JobStatusEnum>();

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

  @Output()
  public onSubmitSuccess: EventEmitter<number> = new EventEmitter<number>();

  public isStatusDropdownOpen: boolean = false;
  public jobDetailForm: FormGroup;
  public jobDetailFormError: string;

  constructor(private readonly router: Router) {}

  public ngOnInit(): void {
    if (this.editMode) {
      if (this.job) {
        this.loadJobFormFromJob(this.job);
      } else {
        this.initJobForm();
      }
    }
  }

  public initJobForm(): void {
    this.jobDetailForm = new FormGroup({
      title: new FormControl('', [Validators.required]),
      pay: new FormControl('', [Validators.required]),
      location: new FormControl('', [Validators.required]),
      date: new FormControl('', [Validators.required]),
      time: new FormControl('', [Validators.required]),
      description: new FormControl('', [Validators.required]),
    });
  }

  public loadJobFormFromJob(job: Job): void {
    this.jobDetailForm = new FormGroup({
      id: new FormControl(job.id),
      title: new FormControl(job.title, [Validators.required]),
      pay: new FormControl(job.pay, [Validators.required]),
      location: new FormControl(job.location, [Validators.required]),
      date: new FormControl(job.time.toDateString(), [Validators.required]),
      time: new FormControl(job.time.toTimeString(), [Validators.required]),
      description: new FormControl(job.description, [Validators.required]),
    });
  }

  public submit(): void {
    if (this.submitFunction == null) {
      console.error('Submit function is not provided.');
      return;
    }

    if (!this.jobDetailForm.valid) {
      this.jobDetailForm.markAllAsTouched();
      return;
    }

    this.submitFunction(this.jobDetailForm.value)
      .then((response) => {
        this.handleSubmitSuccess(response.payload);
      })
      .catch((error) => {
        this.jobDetailFormError = error.error?.message;
      });
  }

  private handleSubmitSuccess(jobId: number): void {
    this.onSubmitSuccess.emit(jobId);
  }

  public toggleStatusDropdown(): void {
    if (this.isJobStatusViewOnly() || this.pending) return;
    this.isStatusDropdownOpen = !this.isStatusDropdownOpen;
  }

  public selectStatus(status: JobStatusEnum): void {
    if (this.isJobStatusViewOnly() || this.pending) return;
    this.isStatusDropdownOpen = false;
    this.statusChange.emit(status);
  }

  public shouldDisplayJobStatus(): boolean {
    return (
      this.router.url.startsWith('/my-current-jobs') ||
      this.router.url.startsWith('/my-posted-jobs')
    );
  }

  public isJobStatusViewOnly(): boolean {
    return (
      !this.canChangeStatus || !this.router.url.startsWith('/my-current-jobs')
    );
  }
}
