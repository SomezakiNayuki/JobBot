import { FormBuilder } from '@angular/forms';

import { makeJob, jobDraft } from 'src/app/features/jobs/testing/job.fixture';

import { JobFormComponent } from './job-form.component';

describe('JobFormComponent', () => {
  let editor: JobFormComponent;

  beforeEach(() => {
    editor = new JobFormComponent(new FormBuilder());
  });

  describe('job input', () => {
    it('prepares an empty form for a new job', () => {
      editor.job = makeJob();
      editor.job = undefined;
      expect(editor.form.controls.title.value).toBe('');
      expect(editor.form.invalid).toBeTrue();
    });

    it('splits the existing job time into date and time fields', () => {
      editor.job = makeJob();
      expect(editor.form.getRawValue()).toEqual(jobDraft);
    });
  });

  describe('submit', () => {
    it('emits a complete draft', () => {
      const save = spyOn(editor.save, 'emit');
      editor.form.setValue(jobDraft);
      editor.submit();
      expect(save).toHaveBeenCalledOnceWith(jobDraft);
    });

    it('marks missing fields without saving', () => {
      const save = spyOn(editor.save, 'emit');
      editor.submit();
      expect(editor.form.controls.title.touched).toBeTrue();
      expect(save).not.toHaveBeenCalled();
    });
  });
});
