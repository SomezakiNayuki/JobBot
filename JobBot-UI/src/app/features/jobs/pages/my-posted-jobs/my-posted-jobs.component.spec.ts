import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import { JobService } from 'src/app/features/jobs/data-access/job.service';

import { JobActions } from '../../store/job.actions';
import { MyPostedJobsComponent } from './my-posted-jobs.component';

describe('MyPostedJobsComponent', () => {
  let store: MockStore;
  let service: jasmine.SpyObj<JobService>;

  beforeEach(() => {
    service = jasmine.createSpyObj('JobService', ['deleteJob']);
    TestBed.configureTestingModule({
      imports: [MyPostedJobsComponent],
      providers: [
        provideMockStore({
          initialState: { jobs: { myPostedJobs: [] }, user: { user: null } },
        }),
        { provide: JobService, useValue: service },
      ],
    });
    store = TestBed.inject(MockStore);
    spyOn(store, 'dispatch');
  });

  it('fetches jobs once a user signs in', () => {
    TestBed.createComponent(MyPostedJobsComponent);
    store.setState({ jobs: { myPostedJobs: [] }, user: { user: { id: 2 } } });
    expect(store.dispatch).toHaveBeenCalledOnceWith(
      JobActions.fetchMyPostedJobs({ userId: 2 })
    );
  });

  it('skips guest requests and stops listening on destroy', () => {
    const fixture = TestBed.createComponent(MyPostedJobsComponent);
    fixture.destroy();
    store.setState({ jobs: { myPostedJobs: [] }, user: { user: { id: 2 } } });
    expect(store.dispatch).not.toHaveBeenCalled();
  });

  it('deletes only the selected job', () => {
    const page = TestBed.createComponent(
      MyPostedJobsComponent
    ).componentInstance;
    expect(service.deleteJob).not.toHaveBeenCalled();
    page.deleteJob(7);
    expect(service.deleteJob).toHaveBeenCalledOnceWith(7);
  });
});
