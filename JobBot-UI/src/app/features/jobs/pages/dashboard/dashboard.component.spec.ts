import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TranslateModule } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

import { JobImagesService } from 'src/app/features/jobs/data-access/job-images.service';
import { JobService } from 'src/app/features/jobs/data-access/job.service';
import { makeJob } from 'src/app/features/jobs/testing/job.fixture';

import { JobActions } from '../../store/job.actions';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let store: MockStore;
  let dashboard: DashboardComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DashboardComponent, TranslateModule.forRoot()],
      providers: [
        provideMockStore({ initialState: { jobs: { jobs: [] } } }),
        { provide: JobImagesService, useValue: { load: async () => [] } },
        { provide: JobService, useValue: { getComments: async () => [] } },
      ],
    });
    store = TestBed.inject(MockStore);
    dashboard = new DashboardComponent(store);
  });

  it('requests jobs when the page opens', () => {
    const dispatch = spyOn(store, 'dispatch');
    dashboard.ngOnInit();
    expect(dispatch).toHaveBeenCalledOnceWith(JobActions.fetchJobs());
  });

  it('hides job status but keeps Accept when opening a dashboard card', () => {
    store.setState({ jobs: { jobs: [makeJob()] }, user: { user: { id: 2 } } });
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement;
    root.querySelector('jb-job-card button').click();
    fixture.detectChanges();

    expect(root.querySelector('.jb-job-accept-button')).not.toBeNull();
    expect(root.querySelector('.jb-job-status-button')).toBeNull();
    expect(root.querySelector('.jb-job-statuses-dropdown')).toBeNull();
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
