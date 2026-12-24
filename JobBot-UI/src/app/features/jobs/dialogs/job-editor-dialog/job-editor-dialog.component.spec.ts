import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';

import { JobImagesService } from 'src/app/features/jobs/data-access/job-images.service';
import { JobService } from 'src/app/features/jobs/data-access/job.service';
import { makeJob, jobDraft } from 'src/app/features/jobs/testing/job.fixture';
import { ModalComponent } from 'src/app/shared/ui/modal/modal.component';

import { JobEditorDialogComponent } from './job-editor-dialog.component';

describe('JobEditorDialogComponent', () => {
  let fixture: ComponentFixture<JobEditorDialogComponent>;
  let editor: JobEditorDialogComponent;
  let service: jasmine.SpyObj<JobService>;
  let close: jasmine.Spy;

  beforeEach(() => {
    service = jasmine.createSpyObj('JobService', ['saveJob']);
    TestBed.configureTestingModule({
      imports: [JobEditorDialogComponent, TranslateModule.forRoot()],
      providers: [
        { provide: JobService, useValue: service },
        { provide: JobImagesService, useValue: { load: async () => [] } },
      ],
    });
    fixture = TestBed.createComponent(JobEditorDialogComponent);
    fixture.detectChanges();
    editor = fixture.componentInstance;
    close = spyOn(
      fixture.debugElement.query(By.directive(ModalComponent))
        .componentInstance,
      'close'
    );
  });

  describe('show', () => {
    it('loads the selected job for editing', () => {
      const job = makeJob();

      editor.show(job);

      expect(editor.job).toBe(job);
      expect(service.saveJob).not.toHaveBeenCalled();
    });

    it('starts a fresh draft after editing a different job', () => {
      editor.show(makeJob());
      editor.changes.deletions.push(5);
      editor.show();
      expect(editor.job).toBeUndefined();
      expect(editor.changes.deletions).toEqual([]);
    });
  });

  describe('save', () => {
    const invalidSchedule = {
      status: 400,
      error: { code: 'INVALID_SCHEDULE' },
    };

    it('shows the schedule prompt above a new job form until retry', async () => {
      editor.show();
      service.saveJob.and.rejectWith(invalidSchedule);
      await editor.save(jobDraft);
      fixture.detectChanges();
      const prompt = fixture.nativeElement.querySelector('jb-prompt');
      expect(prompt.textContent).toContain('job-detail.form.error.schedule');
      expect(prompt.nextElementSibling.localName).toBe('jb-job-form');
      expect(close).not.toHaveBeenCalled();

      service.saveJob.and.rejectWith({
        status: 400,
        error: { code: 'INVALID_PAY' },
      });
      await editor.save(jobDraft);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('jb-prompt')).toBeNull();
    });

    it('clears the prompt on reopen and ignores invalid schedules on edits', async () => {
      editor.show();
      service.saveJob.and.rejectWith(invalidSchedule);
      await editor.save(jobDraft);
      editor.show(makeJob());
      expect(editor.invalidSchedule).toBeFalse();
      await editor.save(jobDraft);
      expect(editor.invalidSchedule).toBeFalse();
    });

    it('saves an existing job by ID and closes', async () => {
      editor.show(makeJob());
      service.saveJob.and.resolveTo();
      await editor.save(jobDraft);
      expect(service.saveJob).toHaveBeenCalledWith(jobDraft, editor.changes, 7);
      expect(close).toHaveBeenCalled();
    });

    it('allows retry after a failed save', async () => {
      editor.show();
      service.saveJob.and.rejectWith({ status: 500 });
      await editor.save(jobDraft);
      expect(editor.pending).toBeFalse();
      expect(close).not.toHaveBeenCalled();
    });

    it('prevents a duplicate post while saving', async () => {
      editor.show();
      service.saveJob.and.resolveTo();
      await Promise.all([editor.save(jobDraft), editor.save(jobDraft)]);
      expect(service.saveJob).toHaveBeenCalledTimes(1);
      expect(close).toHaveBeenCalledTimes(1);
    });
  });
});
