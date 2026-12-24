import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import { jobDraft } from 'src/app/features/jobs/testing/job.fixture';
import JobStatusEnum from 'src/enums/job-status.enum';

import { JobActions } from '../store/job.actions';
import { JobImagesService } from './job-images.service';
import { JobService } from './job.service';

describe('JobService', () => {
  const api = 'http://localhost:8080/api';
  const time = new Date(2027, 5, 1, 14, 30).toISOString();
  const input = {
    title: jobDraft.title,
    pay: 50,
    location: jobDraft.location,
    description: jobDraft.description,
    time,
  };
  const job = {
    ...input,
    id: 7,
    employerId: 1,
    employeeId: null,
    status: 'POSTING',
    available: true,
  };
  const failure = { status: 500, statusText: 'Offline' };
  const comment = {
    id: 11,
    author: { id: 2, username: 'Alex' },
    content: 'Interested',
    replyToUser: null,
  };
  const changes = { uploads: [], deletions: [] };
  let service: JobService;
  let http: HttpTestingController;
  let store: MockStore;
  let images: jasmine.SpyObj<JobImagesService>;

  beforeEach(() => {
    images = jasmine.createSpyObj('JobImagesService', ['save']);
    images.save.and.resolveTo({ imagesSaved: true });
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        provideMockStore({ initialState: { user: { user: { id: 2 } } } }),
        { provide: JobImagesService, useValue: images },
      ],
    });
    service = TestBed.inject(JobService);
    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(MockStore);
    spyOn(store, 'dispatch');
  });

  afterEach(() => http.verify());

  describe('saveJob', () => {
    it('creates a job before saving its images and refreshing both lists', async () => {
      const result = service.saveJob(jobDraft, changes);
      const request = http.expectOne({ method: 'POST', url: api + '/jobs' });
      expect(request.request.body).toEqual(input);
      expect(request.request.withCredentials).toBeTrue();
      expect(images.save).not.toHaveBeenCalled();
      request.flush(job, { status: 201, statusText: 'Created' });
      expect(await result).toEqual({ imagesSaved: true });
      expect(images.save).toHaveBeenCalledWith(7, changes);
      expect(store.dispatch).toHaveBeenCalledWith(JobActions.fetchJobs());
      expect(store.dispatch).toHaveBeenCalledWith(
        JobActions.fetchMyPostedJobs({ userId: 2 })
      );
    });

    it('updates an existing job and reports an image failure separately', async () => {
      images.save.and.resolveTo({ imagesSaved: false });
      const result = service.saveJob(jobDraft, changes, 7);
      const request = http.expectOne({ method: 'PUT', url: api + '/jobs/7' });
      expect(request.request.body).toEqual(input);
      expect(request.request.withCredentials).toBeTrue();
      request.flush(job);
      expect(await result).toEqual({ imagesSaved: false });
    });

    it('skips image changes when the server rejects the job', async () => {
      const result = service.saveJob(jobDraft, changes);
      http.expectOne(api + '/jobs').flush({}, failure);
      await expectAsync(result).toBeRejected();
      expect(images.save).not.toHaveBeenCalled();
      expect(store.dispatch).not.toHaveBeenCalled();
    });

    it('rejects guest submissions before sending a request', async () => {
      store.setState({ user: { user: null } });
      await expectAsync(
        service.saveJob(jobDraft, changes)
      ).toBeRejectedWithError(/Sign in/);
    });
  });

  describe('job lists', () => {
    it('excludes unavailable jobs from the dashboard', async () => {
      const result = service.getJobs();
      http
        .expectOne(api + '/jobs')
        .flush([job, { ...job, id: 8, available: false }]);
      expect((await result).map((job) => job.id)).toEqual([7]);
    });

    for (const list of [
      { name: 'dashboard', path: '/jobs', load: () => service.getJobs() },
      {
        name: 'posted',
        path: '/users/2/jobs/posted',
        load: () => service.getPostedJobsByUserId(2),
      },
      {
        name: 'current',
        path: '/users/2/jobs/accepted',
        load: () => service.getCurrentJobsByUserId(2),
      },
    ]) {
      it('converts ' + list.name + ' job times', async () => {
        const result = list.load();
        http.expectOne(api + list.path).flush([job]);
        const [saved] = await result;
        expect(saved.status).toBe(JobStatusEnum.POSTING);
        expect(saved.time.toString()).toBe('2027-06-01 14:30');
      });

      it('reports a failed ' + list.name + ' request', async () => {
        const result = list.load();
        http.expectOne(api + list.path).flush({}, failure);
        await expectAsync(result).toBeRejected();
      });
    }
  });

  describe('acceptJob', () => {
    it('uses the session alone and refreshes both lists', async () => {
      const result = service.acceptJob(7);
      const request = http.expectOne({
        method: 'POST',
        url: api + '/jobs/7/accept',
      });
      expect(request.request.body).toBeNull();
      expect(request.request.withCredentials).toBeTrue();
      request.flush({
        ...job,
        employeeId: 2,
        available: false,
        status: 'IN_PROGRESS',
      });
      await result;
      expect(store.dispatch).toHaveBeenCalledWith(JobActions.fetchJobs());
      expect(store.dispatch).toHaveBeenCalledWith(
        JobActions.fetchMyCurrentJobs({ userId: 2 })
      );
    });

    it('leaves the store unchanged after rejection', async () => {
      const result = service.acceptJob(7);
      http.expectOne(api + '/jobs/7/accept').flush({}, failure);
      await expectAsync(result).toBeRejected();
      expect(store.dispatch).not.toHaveBeenCalled();
    });
  });

  describe('setJobStatus', () => {
    it('publishes the status only after saving', async () => {
      const status = JobStatusEnum.COMPLETED;
      const result = service.setJobStatus(7, status);
      const request = http.expectOne({
        method: 'PATCH',
        url: api + '/jobs/7/status',
      });
      expect(request.request.withCredentials).toBeTrue();
      expect(request.request.body).toEqual({ status });
      expect(store.dispatch).not.toHaveBeenCalled();
      request.flush({ ...job, status });
      await result;
      expect(store.dispatch).toHaveBeenCalledWith(
        JobActions.jobStatusUpdated({ jobId: 7, status })
      );
    });

    it('does not publish a rejected status', async () => {
      const result = service.setJobStatus(7, JobStatusEnum.DELAYED);
      http.expectOne(api + '/jobs/7/status').flush({}, failure);
      await expectAsync(result).toBeRejected();
      expect(store.dispatch).not.toHaveBeenCalled();
    });
  });

  describe('deleteJob', () => {
    it('refreshes posted jobs after deletion', async () => {
      const result = service.deleteJob(7);
      const request = http.expectOne({
        method: 'DELETE',
        url: api + '/jobs/7',
      });
      expect(request.request.withCredentials).toBeTrue();
      request.flush(null, { status: 204, statusText: 'No Content' });
      await result;
      expect(store.dispatch).toHaveBeenCalledWith(
        JobActions.fetchMyPostedJobs({ userId: 2 })
      );
    });

    it('does not refresh the list if deletion fails', async () => {
      const result = service.deleteJob(7);
      http.expectOne(api + '/jobs/7').flush({}, failure);
      await expectAsync(result).toBeRejected();
      expect(store.dispatch).not.toHaveBeenCalled();
    });
  });

  describe('getComments', () => {
    it('returns the comments for the requested job', async () => {
      const result = service.getComments(7);
      http
        .expectOne({ method: 'GET', url: api + '/jobs/7/comments' })
        .flush([comment]);

      expect(await result).toEqual([comment]);
    });

    it('reports a failed request instead of returning an empty list', async () => {
      const result = service.getComments(7);
      http.expectOne(api + '/jobs/7/comments').flush({}, failure);

      await expectAsync(result).toBeRejected();
    });
  });

  describe('addComment', () => {
    it('sends only the content with the session and returns the saved comment', async () => {
      const result = service.addComment(7, comment.content);
      const request = http.expectOne({
        method: 'POST',
        url: api + '/jobs/7/comments',
      });

      expect(request.request.withCredentials).toBeTrue();
      expect(request.request.body).toEqual({
        content: comment.content,
      });
      request.flush(comment);
      expect(await result).toEqual(comment);
    });

    it('rejects a reply when the session has expired', async () => {
      const result = service.addComment(7, 'Yes', 3);
      const request = http.expectOne(api + '/jobs/7/comments');
      expect(request.request.body.replyToUserId).toBe(3);
      request.flush({}, { status: 401, statusText: 'Unauthorized' });

      await expectAsync(result).toBeRejectedWith(
        jasmine.objectContaining({ status: 401 })
      );
    });
  });

  describe('deleteComment', () => {
    it('deletes the selected comment with the current session', async () => {
      const result = service.deleteComment(7, 11);
      const request = http.expectOne({
        method: 'DELETE',
        url: api + '/jobs/7/comments/11',
      });

      expect(request.request.withCredentials).toBeTrue();
      request.flush(null);
      await expectAsync(result).toBeResolved();
    });

    it('reports a forbidden deletion to the caller', async () => {
      const result = service.deleteComment(7, 11);
      http
        .expectOne(api + '/jobs/7/comments/11')
        .flush({}, { status: 403, statusText: 'Forbidden' });

      await expectAsync(result).toBeRejectedWith(
        jasmine.objectContaining({ status: 403 })
      );
    });
  });
});
