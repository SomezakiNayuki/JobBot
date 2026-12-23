import Job from './job.model';

export interface JobDraft
  extends Pick<Job, 'title' | 'pay' | 'location' | 'description'> {
  date: string;
  time: string;
}

export interface ImageChanges {
  uploads: File[];
  deletions: number[];
}
