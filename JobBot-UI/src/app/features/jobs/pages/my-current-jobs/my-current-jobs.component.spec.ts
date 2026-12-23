import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import { JobActions } from '../../store/job.actions';
import { MyCurrentJobsComponent } from './my-current-jobs.component';

describe('MyCurrentJobsComponent', () => {
  let store: MockStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MyCurrentJobsComponent, HttpClientTestingModule],
      providers: [
        provideMockStore({
          initialState: { jobs: { myCurrentJobs: [] }, user: { user: null } },
        }),
      ],
    });
    store = TestBed.inject(MockStore);
    spyOn(store, 'dispatch');
  });

  it('fetches jobs once a user signs in', () => {
    TestBed.createComponent(MyCurrentJobsComponent);
    store.setState({ jobs: { myCurrentJobs: [] }, user: { user: { id: 2 } } });
    expect(store.dispatch).toHaveBeenCalledOnceWith(
      JobActions.fetchMyCurrentJobs({ userId: 2 })
    );
  });

  it('skips guest requests and stops listening on destroy', () => {
    const fixture = TestBed.createComponent(MyCurrentJobsComponent);
    fixture.destroy();
    store.setState({ jobs: { myCurrentJobs: [] }, user: { user: { id: 2 } } });
    expect(store.dispatch).not.toHaveBeenCalled();
  });
});
