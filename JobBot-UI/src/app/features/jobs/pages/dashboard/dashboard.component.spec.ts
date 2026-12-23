import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom } from 'rxjs';

import { makeJob } from 'src/app/features/jobs/testing/job.fixture';

import { JobActions } from '../../store/job.actions';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let store: MockStore;
  let dashboard: DashboardComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideMockStore({ initialState: { jobs: { jobs: [] } } })],
    });
    store = TestBed.inject(MockStore);
    dashboard = new DashboardComponent(store);
  });

  it('requests jobs when the page opens', () => {
    const dispatch = spyOn(store, 'dispatch');
    dashboard.ngOnInit();
    expect(dispatch).toHaveBeenCalledOnceWith(JobActions.fetchJobs());
  });

  it('alternates jobs between columns in their original order', async () => {
    const jobs = [1, 2, 3].map((id) => makeJob({ id }));
    store.setState({ jobs: { jobs } });
    expect(await firstValueFrom(dashboard.jobs$)).toEqual({
      leftColumn: [jobs[0], jobs[2]],
      rightColumn: [jobs[1]],
    });
  });

  it('renders two empty columns when no jobs are available', async () => {
    expect(await firstValueFrom(dashboard.jobs$)).toEqual({
      leftColumn: [],
      rightColumn: [],
    });
  });
});
