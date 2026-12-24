import { Injectable } from '@angular/core';

import { BaseServerRoutesService } from 'src/app/core/api/base-server-routes.service';

@Injectable({
  providedIn: 'root',
})
export class JobApiService extends BaseServerRoutesService {
  readonly jobsURL = this.getBaseServerURL() + '/api/jobs';

  jobURL(jobId: number): string {
    return this.jobsURL + '/' + jobId;
  }

  userJobsURL(userId: number, list: 'posted' | 'accepted'): string {
    return this.getBaseServerURL() + '/api/users/' + userId + '/jobs/' + list;
  }

  acceptURL(jobId: number): string {
    return this.jobURL(jobId) + '/accept';
  }

  statusURL(jobId: number): string {
    return this.jobURL(jobId) + '/status';
  }

  imagesURL(jobId: number): string {
    return this.jobURL(jobId) + '/images';
  }

  imageURL(jobId: number, imageId: number): string {
    return this.imagesURL(jobId) + '/' + imageId;
  }

  commentsURL(jobId: number): string {
    return this.jobURL(jobId) + '/comments';
  }

  commentURL(jobId: number, commentId: number): string {
    return this.commentsURL(jobId) + '/' + commentId;
  }
}
