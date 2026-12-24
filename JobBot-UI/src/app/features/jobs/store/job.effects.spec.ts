import { fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { Actions } from '@ngrx/effects';
import { Action } from '@ngrx/store';
import { Subject } from 'rxjs';

import { UserActions } from 'src/app/features/auth/store/user.action';

import { JobService } from '../data-access/job.service';
import { makeJob } from '../testing/job.fixture';
import { JobActions } from './job.actions';
import { JobEffects } from './job.effects';

describe('JobEffects', () => {
  let actions: Subject<Action>;
  let service: jasmine.SpyObj<JobService>;
  let effects: JobEffects;

  beforeEach(() => {
    actions = new Subject<Action>();
    service = jasmine.createSpyObj('JobService', [
      'getJobs',
      'getPostedJobsByUserId',
      'getCurrentJobsByUserId',
    ]);
    effects = new JobEffects(new Actions(actions), service);
  });

  afterEach(() => actions.complete());

  describe('fetchJobs', () => {
    it('reports a failed load and still accepts a retry', fakeAsync(() => {
      const publish = jasmine.createSpy('publish');
      effects.fetchJobs$.subscribe(publish);
      service.getJobs.and.rejectWith({
        error: { detail: 'Server unavailable.' },
      });
      actions.next(JobActions.fetchJobs());
      flushMicrotasks();
      expect(publish).toHaveBeenCalledWith(
        JobActions.fetchFailed({ list: 'jobs', message: 'Server unavailable.' })
      );
      service.getJobs.and.resolveTo([]);
      actions.next(JobActions.fetchJobs());
      flushMicrotasks();
      expect(publish).toHaveBeenCalledWith(
        JobActions.fetchJobsSuccess({ jobs: [] })
      );
    }));

    it('publishes dashboard jobs in server order', fakeAsync(() => {
      const jobs = [makeJob({ id: 2 }), makeJob({ id: 1 })];
      service.getJobs.and.resolveTo(jobs);
      const publish = jasmine.createSpy('publish');
      effects.fetchJobs$.subscribe(publish);

      actions.next(JobActions.fetchJobs());
      flushMicrotasks();

      expect(publish).toHaveBeenCalledOnceWith(
        JobActions.fetchJobsSuccess({ jobs })
      );
    }));

    it('ignores a request for a private list', () => {
      const subscription = effects.fetchJobs$.subscribe();

      actions.next(JobActions.fetchMyPostedJobs({ userId: 2 }));

      expect(service.getJobs).not.toHaveBeenCalled();
      subscription.unsubscribe();
    });
  });

  describe('fetchMyCurrentJobs', () => {
    it('loads the requested current jobs', fakeAsync(() => {
      const jobs = [makeJob()];
      service.getCurrentJobsByUserId.and.resolveTo(jobs);
      const publish = jasmine.createSpy('publish');
      effects.fetchMyCurrentJobs$.subscribe(publish);

      actions.next(JobActions.fetchMyCurrentJobs({ userId: 2 }));
      flushMicrotasks();

      expect(service.getCurrentJobsByUserId).toHaveBeenCalledWith(2);
      expect(publish).toHaveBeenCalledOnceWith(
        JobActions.fetchMyCurrentJobsSuccess({ myCurrentJobs: jobs })
      );
    }));

    it('discards a response that arrives after logout', fakeAsync(() => {
      service.getCurrentJobsByUserId.and.resolveTo([makeJob()]);
      const publish = jasmine.createSpy('publish');
      effects.fetchMyCurrentJobs$.subscribe(publish);

      actions.next(JobActions.fetchMyCurrentJobs({ userId: 2 }));
      actions.next(UserActions.clearUser());
      flushMicrotasks();

      expect(publish).not.toHaveBeenCalled();
    }));
  });

  describe('fetchMyPostedJobs', () => {
    it('loads the requested posted jobs', fakeAsync(() => {
      const jobs = [makeJob()];
      service.getPostedJobsByUserId.and.resolveTo(jobs);
      const publish = jasmine.createSpy('publish');
      effects.fetchMyPostedJobs$.subscribe(publish);

      actions.next(JobActions.fetchMyPostedJobs({ userId: 2 }));
      flushMicrotasks();

      expect(service.getPostedJobsByUserId).toHaveBeenCalledWith(2);
      expect(publish).toHaveBeenCalledOnceWith(
        JobActions.fetchMyPostedJobsSuccess({ myPostedJobs: jobs })
      );
    }));

    it('discards a response that arrives after logout', fakeAsync(() => {
      service.getPostedJobsByUserId.and.resolveTo([makeJob()]);
      const publish = jasmine.createSpy('publish');
      effects.fetchMyPostedJobs$.subscribe(publish);

      actions.next(JobActions.fetchMyPostedJobs({ userId: 2 }));
      actions.next(UserActions.clearUser());
      flushMicrotasks();

      expect(publish).not.toHaveBeenCalled();
    }));
  });
});
