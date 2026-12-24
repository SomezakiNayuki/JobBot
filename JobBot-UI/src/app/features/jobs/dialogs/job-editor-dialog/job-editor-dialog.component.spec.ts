import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';

import { JobService } from 'src/app/features/jobs/data-access/job.service';
import { makeJob, jobDraft } from 'src/app/features/jobs/testing/job.fixture';
import { ModalComponent } from 'src/app/shared/ui/modal/modal.component';

import { JobEditorDialogComponent } from './job-editor-dialog.component';

describe('JobEditorDialogComponent', () => {
  let editor: JobEditorDialogComponent;
  let service: jasmine.SpyObj<JobService>;
  let close: jasmine.Spy;

  beforeEach(() => {
    service = jasmine.createSpyObj('JobService', ['saveJob']);
    TestBed.configureTestingModule({
      imports: [JobEditorDialogComponent, TranslateModule.forRoot()],
      providers: [{ provide: JobService, useValue: service }],
    });
    const fixture = TestBed.createComponent(JobEditorDialogComponent);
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
    it('saves an existing job by ID and closes', async () => {
      editor.show(makeJob());
      service.saveJob.and.resolveTo({ imagesSaved: true });
      await editor.save(jobDraft);
      expect(service.saveJob).toHaveBeenCalledWith(jobDraft, editor.changes, 7);
      expect(close).toHaveBeenCalled();
    });

    it('allows retry after a failed save', async () => {
      editor.show();
      service.saveJob.and.rejectWith({ status: 500 });
      await editor.save(jobDraft);
      expect(editor.actionError).toBe('job-card-modal.error.save');
      expect(editor.pending).toBeFalse();
      expect(editor.saved).toBeFalse();
      expect(close).not.toHaveBeenCalled();
    });

    it('prevents a duplicate post when only image uploads failed', async () => {
      editor.show();
      service.saveJob.and.resolveTo({
        imagesSaved: false,
        imageError: {
          error: {
            code: 'INVALID_IMAGE',
            detail: 'Upload a JPEG or PNG image.',
          },
        },
      });
      await editor.save(jobDraft);
      await editor.save(jobDraft);
      expect(service.saveJob).toHaveBeenCalledTimes(1);
      expect(editor.actionError).toBe('job-card-modal.error.images');
      expect(editor.imageError).toBe('Upload a JPEG or PNG image.');
      expect(close).not.toHaveBeenCalled();
    });
  });
});
