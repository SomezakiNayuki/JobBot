import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import { UserSelectors } from 'src/app/features/auth/store/user.selectors';
import { JobActions } from 'src/app/features/jobs/store/job.actions';
import JobStatusEnum from 'src/enums/job-status.enum';
import { JobComment } from 'src/models/job-comment.model';
import { ImageChanges, JobDraft } from 'src/models/job-draft.model';
import Job from 'src/models/job.model';
import Time from 'src/models/time.model';

import { JobApiService } from './job-api.service';
import { JobImagesService } from './job-images.service';

type JobResponse = Omit<Job, 'time'> & { time: number[] };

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
  ): Promise<{ imagesSaved: boolean }> {
    const user = this.user();
    if (!user) throw new Error('Sign in before saving a job.');

    const { date, time, ...fields } = draft;
    const data = { ...fields, time: date + ' ' + time };
    const creating = id == null;
    const response = await firstValueFrom(
      this.http.post<{ payload: number }>(
        creating
          ? this.jobApi.getCreateJobURL()
          : this.jobApi.getUpdateJobURL(),
        creating ? { ...data, userId: user.id } : { ...data, id }
      )
    );
    const jobId = id ?? response.payload;
    const imagesSaved = await this.images.save(jobId, changes);
    this.store.dispatch(JobActions.fetchJobs());
    if (this.user()?.id === user.id) {
      this.store.dispatch(JobActions.fetchMyPostedJobs({ userId: user.id }));
    }
    return { imagesSaved };
  }

  private async loadJobs(url: string): Promise<Job[]> {
    const jobs = await firstValueFrom(this.http.get<JobResponse[]>(url));
    return jobs.map((job) => ({ ...job, time: new Time(job.time) }));
  }

  async getJobs(): Promise<Job[]> {
    const jobs = await this.loadJobs(this.jobApi.getGetJobsURL());
    return jobs.filter((job) => job.available !== false);
  }

  public async acceptJob(jobId: number, userId: number): Promise<void> {
    await firstValueFrom(
      this.http.post(this.jobApi.getAcceptJobURL(jobId), userId, {
        withCredentials: true,
      })
    );
    this.store.dispatch(JobActions.fetchJobs());
    this.store.dispatch(JobActions.fetchMyCurrentJobs({ userId }));
  }

  public async setJobStatus(
    jobId: number,
    status: JobStatusEnum
  ): Promise<void> {
    await firstValueFrom(
      this.http.post(
        this.jobApi.getSetJobStatusURL(jobId),
        { status },
        {
          withCredentials: true,
        }
      )
    );
    this.store.dispatch(JobActions.jobStatusUpdated({ jobId, status }));
  }

  async deleteJob(id: number): Promise<void> {
    const user = this.user();
    if (!user) return;
    await firstValueFrom(this.http.delete(this.jobApi.getDeleteJobURL(id)));
    if (this.user()?.id === user.id) {
      this.store.dispatch(JobActions.fetchMyPostedJobs({ userId: user.id }));
    }
  }

  getPostedJobsByUserId(userId: number): Promise<Job[]> {
    return this.loadJobs(this.jobApi.getGetPostedJobsByUserIdURL(userId));
  }

  getCurrentJobsByUserId(userId: number): Promise<Job[]> {
    return this.loadJobs(this.jobApi.getGetCurrentJobsByUserIdURL(userId));
  }

  public getComments(jobId: number): Promise<JobComment[]> {
    return firstValueFrom(
      this.http.get<JobComment[]>(this.jobApi.getCommentsURL(jobId))
    );
  }

  public async addComment(
    jobId: number,
    authorId: number,
    content: string,
    replyToUserId?: number
  ): Promise<JobComment> {
    const response = await firstValueFrom(
      this.http.post<{ payload: JobComment }>(
        this.jobApi.getAddCommentURL(jobId),
        { authorId, content, replyToUserId },
        { withCredentials: true }
      )
    );
    return response.payload;
  }

  public deleteComment(jobId: number, userId: number, commentId: number) {
    return firstValueFrom(
      this.http.delete(
        this.jobApi.getDeleteCommentURL(jobId, userId, commentId),
        {
          withCredentials: true,
        }
      )
    );
  }
}
