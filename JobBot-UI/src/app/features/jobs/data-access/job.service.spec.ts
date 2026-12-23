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
  const api = 'http://localhost:8080/api/job';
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
    images.save.and.resolveTo(true);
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
      const request = http.expectOne({ method: 'POST', url: api + '/create' });
      expect(request.request.body).toEqual(
        jasmine.objectContaining({ userId: 2, time: '2027-06-01 14:30' })
      );
      expect(images.save).not.toHaveBeenCalled();
      request.flush({ payload: 7 });
      expect(await result).toEqual({ imagesSaved: true });
      expect(images.save).toHaveBeenCalledWith(7, changes);
      expect(store.dispatch).toHaveBeenCalledWith(JobActions.fetchJobs());
      expect(store.dispatch).toHaveBeenCalledWith(
        JobActions.fetchMyPostedJobs({ userId: 2 })
      );
    });

    it('updates an existing job and reports an image failure separately', async () => {
      images.save.and.resolveTo(false);
      const result = service.saveJob(jobDraft, changes, 7);
      const request = http.expectOne(api + '/update');
      expect(request.request.body.id).toBe(7);
      request.flush({});
      expect(await result).toEqual({ imagesSaved: false });
    });

    it('skips image changes when the server rejects the job', async () => {
      const result = service.saveJob(jobDraft, changes);
      http.expectOne(api + '/create').flush({}, failure);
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
      http.expectOne(api + '/get').flush([
        { id: 7, time: [2027, 6, 1, 14, 30] },
        { id: 8, time: [], available: false },
      ]);
      expect((await result).map((job) => job.id)).toEqual([7]);
    });

    for (const list of [
      { name: 'dashboard', path: '/get', load: () => service.getJobs() },
      {
        name: 'posted',
        path: '/get/2',
        load: () => service.getPostedJobsByUserId(2),
      },
      {
        name: 'current',
        path: '/get/2/accepted',
        load: () => service.getCurrentJobsByUserId(2),
      },
    ]) {
      it('converts ' + list.name + ' job times', async () => {
        const result = list.load();
        http.expectOne(api + list.path).flush([{ time: [2027, 6, 1, 14, 30] }]);
        expect((await result)[0].time.toString()).toBe('2027-06-01 14:30');
      });

      it('reports a failed ' + list.name + ' request', async () => {
        const result = list.load();
        http.expectOne(api + list.path).flush({}, failure);
        await expectAsync(result).toBeRejected();
      });
    }
  });

  describe('acceptJob', () => {
    it('sends the worker ID with the session and refreshes both lists', async () => {
      const result = service.acceptJob(7, 2);
      const request = http.expectOne(api + '/accept/7');
      expect(request.request.body).toBe(2);
      expect(request.request.withCredentials).toBeTrue();
      request.flush({});
      await result;
      expect(store.dispatch).toHaveBeenCalledWith(JobActions.fetchJobs());
      expect(store.dispatch).toHaveBeenCalledWith(
        JobActions.fetchMyCurrentJobs({ userId: 2 })
      );
    });

    it('leaves the store unchanged after rejection', async () => {
      const result = service.acceptJob(7, 2);
      http.expectOne(api + '/accept/7').flush({}, failure);
      await expectAsync(result).toBeRejected();
      expect(store.dispatch).not.toHaveBeenCalled();
    });
  });

  describe('setJobStatus', () => {
    it('publishes the status only after saving', async () => {
      const status = JobStatusEnum.COMPLETED;
      const result = service.setJobStatus(7, status);
      const request = http.expectOne(api + '/setStatus/7');
      expect(request.request.body).toEqual({ status });
      expect(store.dispatch).not.toHaveBeenCalled();
      request.flush({});
      await result;
      expect(store.dispatch).toHaveBeenCalledWith(
        JobActions.jobStatusUpdated({ jobId: 7, status })
      );
    });

    it('does not publish a rejected status', async () => {
      const result = service.setJobStatus(7, JobStatusEnum.DELAYED);
      http.expectOne(api + '/setStatus/7').flush({}, failure);
      await expectAsync(result).toBeRejected();
      expect(store.dispatch).not.toHaveBeenCalled();
    });
  });

  describe('deleteJob', () => {
    it('refreshes posted jobs after deletion', async () => {
      const result = service.deleteJob(7);
      http.expectOne({ method: 'DELETE', url: api + '/delete/7' }).flush({});
      await result;
      expect(store.dispatch).toHaveBeenCalledWith(
        JobActions.fetchMyPostedJobs({ userId: 2 })
      );
    });

    it('does not refresh the list if deletion fails', async () => {
      const result = service.deleteJob(7);
      http.expectOne(api + '/delete/7').flush({}, failure);
      await expectAsync(result).toBeRejected();
      expect(store.dispatch).not.toHaveBeenCalled();
    });
  });

  describe('getComments', () => {
    it('returns the comments for the requested job', async () => {
      const result = service.getComments(7);
      http
        .expectOne({ method: 'GET', url: api + '/get/7/comments' })
        .flush([comment]);

      expect(await result).toEqual([comment]);
    });

    it('reports a failed request instead of returning an empty list', async () => {
      const result = service.getComments(7);
      http.expectOne(api + '/get/7/comments').flush({}, failure);

      await expectAsync(result).toBeRejected();
    });
  });

  describe('addComment', () => {
    it('sends the author and content with the session and returns the saved comment', async () => {
      const result = service.addComment(7, 2, comment.content);
      const request = http.expectOne({
        method: 'POST',
        url: api + '/addComment/7',
      });

      expect(request.request.withCredentials).toBeTrue();
      expect(request.request.body).toEqual({
        authorId: 2,
        content: comment.content,
        replyToUserId: undefined,
      });
      request.flush({ payload: comment });
      expect(await result).toEqual(comment);
    });

    it('rejects a reply when the session has expired', async () => {
      const result = service.addComment(7, 2, 'Yes', 3);
      const request = http.expectOne(api + '/addComment/7');
      expect(request.request.body.replyToUserId).toBe(3);
      request.flush({}, { status: 401, statusText: 'Unauthorized' });

      await expectAsync(result).toBeRejectedWith(
        jasmine.objectContaining({ status: 401 })
      );
    });
  });

  describe('deleteComment', () => {
    it('deletes the selected comment with the current session', async () => {
      const result = service.deleteComment(7, 2, 11);
      const request = http.expectOne({
        method: 'DELETE',
        url: api + '/deleteComment/7/2/11',
      });

      expect(request.request.withCredentials).toBeTrue();
      request.flush(null);
      await expectAsync(result).toBeResolved();
    });

    it('reports a forbidden deletion to the caller', async () => {
      const result = service.deleteComment(7, 2, 11);
      http
        .expectOne(api + '/deleteComment/7/2/11')
        .flush({}, { status: 403, statusText: 'Forbidden' });

      await expectAsync(result).toBeRejectedWith(
        jasmine.objectContaining({ status: 403 })
      );
    });
  });
});
