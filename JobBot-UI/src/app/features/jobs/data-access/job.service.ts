import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import { UserSelectors } from 'src/app/features/auth/store/user.selectors';
import { JobActions } from 'src/app/features/jobs/store/job.actions';
import JobStatusEnum from 'src/enums/job-status.enum';
import { JobComment } from 'src/models/job-comment.model';
import { ImageChanges, JobDraft } from 'src/models/job-draft.model';
import { dateToTime } from 'src/app/shared/utils/time.util';
import Job, { JobView } from 'src/models/job.model';

import { JobApiService } from './job-api.service';
import { ImageSaveResult, JobImagesService } from './job-images.service';

const session = { withCredentials: true };

@Injectable({
  providedIn: 'root',
})
export class JobService {
  private readonly user = this.store.selectSignal(UserSelectors.user);

  constructor(
    private readonly jobApi: JobApiService,
    private readonly images: JobImagesService,
    private readonly http: HttpClient,
    private readonly store: Store
  ) {}

  async saveJob(
    draft: JobDraft,
    changes: ImageChanges,
    id?: number
  ): Promise<ImageSaveResult> {
    const user = this.user();
    if (!user) throw new Error('Sign in before saving a job.');

    const { date, time, ...fields } = draft;
    const data = {
      ...fields,
      time: new Date(date + 'T' + time).toISOString(),
    };
    const job = await firstValueFrom(
      id == null
        ? this.http.post<JobView>(this.jobApi.jobsURL, data, session)
        : this.http.put<JobView>(this.jobApi.jobURL(id), data, session)
    );
    const result = await this.images.save(job.id, changes);
    this.store.dispatch(JobActions.fetchJobs());
    if (this.user()?.id === user.id) {
      this.store.dispatch(JobActions.fetchMyPostedJobs({ userId: user.id }));
    }
    return result;
  }

  private async loadJobs(url: string): Promise<Job[]> {
    const jobs = await firstValueFrom(this.http.get<JobView[]>(url));
    return jobs.map((job) => ({
      ...job,
      time: dateToTime(new Date(job.time)),
    }));
  }

  async getJobs(): Promise<Job[]> {
    const jobs = await this.loadJobs(this.jobApi.jobsURL);
    return jobs.filter((job) => job.available);
  }

  async acceptJob(jobId: number): Promise<void> {
    const job = await firstValueFrom(
      this.http.post<JobView>(this.jobApi.acceptURL(jobId), null, session)
    );
    this.store.dispatch(JobActions.fetchJobs());
    if (job.employeeId && this.user()?.id === job.employeeId) {
      this.store.dispatch(
        JobActions.fetchMyCurrentJobs({ userId: job.employeeId })
      );
    }
  }

  async setJobStatus(
    jobId: number,
    status: JobStatusEnum
  ): Promise<JobStatusEnum> {
    const job = await firstValueFrom(
      this.http.patch<JobView>(
        this.jobApi.statusURL(jobId),
        { status },
        session
      )
    );
    this.store.dispatch(
      JobActions.jobStatusUpdated({ jobId, status: job.status })
    );
    return job.status;
  }

  async deleteJob(id: number): Promise<void> {
    const user = this.user();
    if (!user) return;
    await firstValueFrom(
      this.http.delete<void>(this.jobApi.jobURL(id), session)
    );
    this.store.dispatch(JobActions.fetchJobs());
    if (this.user()?.id === user.id) {
      this.store.dispatch(JobActions.fetchMyPostedJobs({ userId: user.id }));
    }
  }

  getPostedJobsByUserId(userId: number): Promise<Job[]> {
    return this.loadJobs(this.jobApi.userJobsURL(userId, 'posted'));
  }

  getCurrentJobsByUserId(userId: number): Promise<Job[]> {
    return this.loadJobs(this.jobApi.userJobsURL(userId, 'accepted'));
  }

  public getComments(jobId: number): Promise<JobComment[]> {
    return firstValueFrom(
      this.http.get<JobComment[]>(this.jobApi.commentsURL(jobId))
    );
  }

  addComment(
    jobId: number,
    content: string,
    replyToUserId?: number
  ): Promise<JobComment> {
    const body =
      replyToUserId == null ? { content } : { content, replyToUserId };
    return firstValueFrom(
      this.http.post<JobComment>(this.jobApi.commentsURL(jobId), body, session)
    );
  }

  deleteComment(jobId: number, commentId: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(this.jobApi.commentURL(jobId, commentId), session)
    );
  }
}
