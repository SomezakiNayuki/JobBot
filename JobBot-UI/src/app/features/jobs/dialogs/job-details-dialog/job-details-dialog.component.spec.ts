import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TranslateModule } from '@ngx-translate/core';

import { JobService } from 'src/app/features/jobs/data-access/job.service';
import { makeJob } from 'src/app/features/jobs/testing/job.fixture';
import { ModalComponent } from 'src/app/shared/ui/modal/modal.component';
import JobStatusEnum from 'src/enums/job-status.enum';

import { JobDetailsDialogComponent } from './job-details-dialog.component';

describe('JobDetailsDialogComponent', () => {
  let dialog: JobDetailsDialogComponent;
  let service: jasmine.SpyObj<JobService>;
  let close: jasmine.Spy;

  beforeEach(() => {
    service = jasmine.createSpyObj('JobService', ['acceptJob', 'setJobStatus']);
    TestBed.configureTestingModule({
      imports: [JobDetailsDialogComponent, TranslateModule.forRoot()],
      providers: [
        provideMockStore({ initialState: { user: { user: { id: 2 } } } }),
        { provide: JobService, useValue: service },
      ],
    });
    const fixture = TestBed.createComponent(JobDetailsDialogComponent);
    fixture.detectChanges();
    dialog = fixture.componentInstance;
    const modal = fixture.debugElement.query(
      By.directive(ModalComponent)
    ).componentInstance;
    close = spyOn(modal, 'close');
  });

  describe('show', () => {
    it('opens the requested job', () => {
      const job = makeJob();

      dialog.show(job);

      expect(dialog.job).toBe(job);
      expect(dialog.showStatus).toBeTrue();
    });

    it('keeps acceptance disabled unless the page opts in', async () => {
      dialog.show(makeJob());

      await dialog.acceptJob();

      expect(service.acceptJob).not.toHaveBeenCalled();
    });
  });

  describe('acceptJob', () => {
    beforeEach(() => {
      dialog.allowAccept = true;
      dialog.show(makeJob());
    });

    it('accepts only once and closes after success', async () => {
      service.acceptJob.and.resolveTo();
      const first = dialog.acceptJob();
      const duplicate = dialog.acceptJob();
      expect(close).not.toHaveBeenCalled();
      await Promise.all([first, duplicate]);
      expect(service.acceptJob).toHaveBeenCalledOnceWith(7);
      expect(close).toHaveBeenCalledTimes(1);
    });

    it('stays open if another worker took the job', async () => {
      service.acceptJob.and.rejectWith({ status: 409 });
      await dialog.acceptJob();
      expect(dialog.pending).toBeFalse();
      expect(close).not.toHaveBeenCalled();
    });

    it('does not offer acceptance to posters, guests or for unavailable jobs', () => {
      dialog.show(makeJob({ employerId: 2 }));
      expect(dialog.canAccept).toBeFalse();
      dialog.show(makeJob({ available: false }));
      expect(dialog.canAccept).toBeFalse();
      TestBed.inject(MockStore).setState({ user: { user: null } });
      dialog.show(makeJob());
      expect(dialog.canAccept).toBeFalse();
    });
  });

  describe('changeStatus', () => {
    beforeEach(() => {
      dialog.show(
        makeJob({ employeeId: 2, status: JobStatusEnum.IN_PROGRESS })
      );
    });

    it('allows the assigned worker to complete and reopen a job', async () => {
      service.setJobStatus.and.resolveTo(JobStatusEnum.COMPLETED);
      await dialog.changeStatus(JobStatusEnum.COMPLETED);
      expect(service.setJobStatus).toHaveBeenCalledWith(
        7,
        JobStatusEnum.COMPLETED
      );
      expect(dialog.job.status).toBe(JobStatusEnum.COMPLETED);
      service.setJobStatus.and.resolveTo(JobStatusEnum.IN_PROGRESS);
      await dialog.changeStatus(JobStatusEnum.IN_PROGRESS);
      expect(dialog.job.status).toBe(JobStatusEnum.IN_PROGRESS);
    });

    it('keeps the old status if the update fails', async () => {
      service.setJobStatus.and.rejectWith({ status: 500 });
      await dialog.changeStatus(JobStatusEnum.DELAYED);
      expect(dialog.job.status).toBe(JobStatusEnum.IN_PROGRESS);
    });

    it('allows a signed-in user to change the status regardless of assignment', async () => {
      dialog.show(makeJob({ employeeId: 3, status: JobStatusEnum.COMPLETED }));
      service.setJobStatus.and.resolveTo(JobStatusEnum.DELAYED);
      await dialog.changeStatus(JobStatusEnum.DELAYED);
      expect(service.setJobStatus).toHaveBeenCalledOnceWith(
        7,
        JobStatusEnum.DELAYED
      );
    });

    it('keeps the status read-only for guests', async () => {
      TestBed.inject(MockStore).setState({ user: { user: null } });
      await dialog.changeStatus(JobStatusEnum.DELAYED);
      expect(service.setJobStatus).not.toHaveBeenCalled();
    });
  });
});
