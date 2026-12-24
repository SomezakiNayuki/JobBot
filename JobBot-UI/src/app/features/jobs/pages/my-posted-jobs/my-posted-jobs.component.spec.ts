import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TranslateModule } from '@ngx-translate/core';

import { JobImagesService } from 'src/app/features/jobs/data-access/job-images.service';
import { JobService } from 'src/app/features/jobs/data-access/job.service';
import JobStatusEnum from 'src/enums/job-status.enum';

import { JobEditorDialogComponent } from '../../dialogs/job-editor-dialog/job-editor-dialog.component';
import { JobActions } from '../../store/job.actions';
import { makeJob } from '../../testing/job.fixture';
import { MyPostedJobsComponent } from './my-posted-jobs.component';

describe('MyPostedJobsComponent', () => {
  let store: MockStore;
  let service: jasmine.SpyObj<JobService>;

  beforeEach(() => {
    service = jasmine.createSpyObj('JobService', ['deleteJob']);
    TestBed.configureTestingModule({
      imports: [MyPostedJobsComponent, TranslateModule.forRoot()],
      providers: [
        provideMockStore({
          initialState: { jobs: { myPostedJobs: [] }, user: { user: null } },
        }),
        { provide: JobService, useValue: service },
        { provide: JobImagesService, useValue: { load: async () => [] } },
      ],
    });
    store = TestBed.inject(MockStore);
    spyOn(store, 'dispatch');
  });

  it('lets the owner edit expired and assigned jobs but only delete unassigned jobs', () => {
    const expired = makeJob({
      available: false,
      status: JobStatusEnum.EXPIRED,
    });
    const assigned = makeJob({
      id: 8,
      available: false,
      employeeId: 2,
      status: JobStatusEnum.IN_PROGRESS,
    });
    store.setState({
      jobs: { myPostedJobs: [expired, assigned] },
      user: { user: { id: 1 } },
    });
    const fixture = TestBed.createComponent(MyPostedJobsComponent);
    fixture.detectChanges();
    const editor = fixture.debugElement.query(
      By.directive(JobEditorDialogComponent)
    );
    const show = spyOn(editor.componentInstance, 'show');
    const menus = fixture.nativeElement.querySelectorAll(
      'jb-posted-job-options'
    );
    expect(menus.length).toBe(2);
    expect(menus[0].textContent).toContain('posted-job.job.option.delete');
    expect(menus[1].textContent).not.toContain('posted-job.job.option.delete');
    for (const menu of menus) {
      const [toggle, edit] = menu.querySelectorAll('a');
      toggle.click();
      edit.click();
    }
    expect(show.calls.allArgs()).toEqual([[expired], [assigned]]);
  });

  it('hides owner actions for other users and guests even on available jobs', () => {
    const fixture = TestBed.createComponent(MyPostedJobsComponent);
    for (const user of [{ id: 2 }, null]) {
      store.setState({ jobs: { myPostedJobs: [makeJob()] }, user: { user } });
      fixture.detectChanges();
      expect(
        fixture.nativeElement.querySelector('jb-posted-job-options')
      ).toBeNull();
    }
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

  it('shows the server reason for a rejected deletion', async () => {
    const page = TestBed.createComponent(
      MyPostedJobsComponent
    ).componentInstance;
    service.deleteJob.and.rejectWith({
      status: 409,
      error: { code: 'JOB_UNAVAILABLE', detail: 'Already assigned.' },
    });
    await page.deleteJob(7);
    expect(page.deleteError).toBe('Already assigned.');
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
