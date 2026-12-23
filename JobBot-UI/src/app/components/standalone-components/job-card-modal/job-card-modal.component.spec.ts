import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TranslateModule } from '@ngx-translate/core';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { JobService } from 'src/app/services/job.service';
import Job from 'src/models/job.model';
import JobStatusEnum from 'src/enums/job-status.enum';
import { Router } from '@angular/router';
import { JobDetailComponent } from './job-detail/job-detail.component';
import Time from 'src/models/time.model';

import { JobActions } from 'src/app/store/actions/job/job.actions';
import { JobCardModalComponent } from 'src/app/components/standalone-components/job-card-modal/job-card-modal.component';
import { ModalComponent } from 'src/app/components/meta-components/modal/modal.component';

describe('JobCardModalComponent', () => {
  let component: JobCardModalComponent;
  let fixture: ComponentFixture<JobCardModalComponent>;
  let modalComponent: ModalComponent;
  let mockStore: MockStore;
  let jobs: jasmine.SpyObj<JobService>;
  const router = { url: '/dashboard' };

  beforeEach(async () => {
    router.url = '/dashboard';
    jobs = jasmine.createSpyObj('JobService', ['acceptJob', 'setJobStatus']);
    await TestBed.configureTestingModule({
      declarations: [JobCardModalComponent, ModalComponent, JobDetailComponent],
      imports: [TranslateModule.forRoot()],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        provideMockStore({ initialState: { user: { user: { id: 2 } } } }),
        { provide: JobService, useValue: jobs },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(JobCardModalComponent);
    component = fixture.componentInstance;
    component.job = {
      id: 7,
      employerId: 1,
      available: true,
      time: new Time([2027, 1, 1, 10, 0]),
    } as Job;
    fixture.detectChanges();

    modalComponent = component.jbModal;
    mockStore = TestBed.inject(MockStore);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  function open() {
    modalComponent.display = true;
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('accepts once and closes only after the server responds', async () => {
    jobs.acceptJob.and.resolveTo();
    spyOn(modalComponent, 'close');
    const button = open().querySelector<HTMLButtonElement>(
      '.jb-job-accept-button'
    );
    button.click();
    button.click();
    expect(jobs.acceptJob).toHaveBeenCalledOnceWith(7, 2);
    expect(modalComponent.close).not.toHaveBeenCalled();
    await fixture.whenStable();
    expect(modalComponent.close).toHaveBeenCalled();
  });

  it('keeps the modal open and reports an already taken job', async () => {
    jobs.acceptJob.and.rejectWith({ status: 409 });
    spyOn(modalComponent, 'close');
    const root = open();
    root.querySelector<HTMLButtonElement>('.jb-job-accept-button').click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(component.actionError).toBe('job-card-modal.error.unavailable');
    expect(modalComponent.close).not.toHaveBeenCalled();
    expect(component.pending).toBeFalse();
  });

  it('does not offer Accept to the poster, guests or on unavailable jobs', () => {
    component.job.employerId = 2;
    const root = open();
    expect(root.querySelector('.jb-job-accept-button')).toBeNull();
    component.job.employerId = 1;
    component.job.available = false;
    fixture.detectChanges();
    expect(root.querySelector('.jb-job-accept-button')).toBeNull();
    component.job.available = true;
    mockStore.setState({ user: { user: null } });
    fixture.detectChanges();
    expect(root.querySelector('.jb-job-accept-button')).toBeNull();
  });

  it('lets the assigned worker select a status in My Current Jobs', async () => {
    router.url = '/my-current-jobs';
    component.viewOnlyMode = true;
    component.job.employeeId = 2;
    component.job.jobStatusEnum = JobStatusEnum.IN_PROGRESS;
    jobs.setJobStatus.and.resolveTo();
    const root = open();
    expect(root.querySelector('.jb-job-accept-button')).toBeNull();
    const button = root.querySelector<HTMLButtonElement>(
      '.jb-job-status-button'
    );
    expect(button.textContent).toContain('IN_PROGRESS');
    button.click();
    fixture.detectChanges();
    const options = root.querySelectorAll<HTMLButtonElement>(
      '.jb-job-statuses-dropdown button'
    );
    expect(options.length).toBe(2);
    options[0].click();
    await fixture.whenStable();
    expect(jobs.setJobStatus).toHaveBeenCalledOnceWith(
      7,
      JobStatusEnum.DELAYED
    );
  });

  it('shows the stored status read-only for the poster', () => {
    router.url = '/my-posted-jobs';
    component.viewOnlyMode = true;
    component.job.jobStatusEnum = JobStatusEnum.COMPLETED;
    const root = open();
    const button = root.querySelector<HTMLButtonElement>(
      '.jb-job-status-button'
    );
    expect(button.textContent).toContain('COMPLETED');
    expect(button.disabled).toBeTrue();
    expect(root.querySelector('.jb-job-statuses-dropdown')).toBeNull();
  });

  describe('onSubmit', () => {
    it('should call jbJobDetail submit', () => {
      component.jbJobDetail = jasmine.createSpyObj('JobDetailComponent', [], {
        submit: jasmine.createSpy(),
      });

      component.onSubmit();

      expect(component.jbJobDetail.submit).toHaveBeenCalled();
    });
  });

  describe('onUploadImage', () => {
    beforeEach(() => {
      spyOn(modalComponent, 'close');
      component.jbJobPicture = jasmine.createSpyObj('JobImageComponent', [], {
        uploadImage: jasmine.createSpy(),
      });
    });

    it('should call jbJobPicture uploadImage', () => {
      component.onUploadImage(1);

      expect(component.jbJobPicture.uploadImage).toHaveBeenCalledWith(1);
    });

    it('should dispatch fetchJob action', () => {
      mockStore.dispatch = jasmine.createSpy();

      component.onUploadImage(1);

      expect(mockStore.dispatch).toHaveBeenCalledWith(JobActions.fetchJobs());
    });

    it('should close modal', () => {
      component.onUploadImage(1);

      expect(modalComponent.close).toHaveBeenCalled();
    });
  });

  describe('show', () => {
    it('should call modal component show()', () => {
      spyOn(modalComponent, 'show');

      component.show();

      expect(component.jbModal.show).toHaveBeenCalled();
    });
  });

  describe('close', () => {
    it('should close modal', () => {
      spyOn(modalComponent, 'close');

      component.close();

      expect(modalComponent.close).toHaveBeenCalled();
    });
  });
});
