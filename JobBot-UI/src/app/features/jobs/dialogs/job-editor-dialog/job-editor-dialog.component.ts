import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { apiErrorMessage } from 'src/app/core/api/api-error';
import { JobFormComponent } from 'src/app/features/jobs/components/job-form/job-form.component';
import { JobGalleryComponent } from 'src/app/features/jobs/components/job-gallery/job-gallery.component';
import { ModalComponent } from 'src/app/shared/ui/modal/modal.component';
import { PromptComponent } from 'src/app/shared/ui/prompt/prompt.component';
import { ImageChanges, JobDraft } from 'src/models/job-draft.model';
import Job from 'src/models/job.model';

import { JobService } from '../../data-access/job.service';
import { jobDialogError } from '../job-dialog-error';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    JobFormComponent,
    JobGalleryComponent,
    ModalComponent,
    PromptComponent,
  ],
  selector: 'jb-job-editor-dialog',
  templateUrl: './job-editor-dialog.component.html',
  styleUrls: ['../job-dialog.css'],
})
export class JobEditorDialogComponent {
  @ViewChild(ModalComponent) private modal: ModalComponent;
  job?: Job;
  changes: ImageChanges = { uploads: [], deletions: [] };
  pending = false;
  saved = false;
  imageError = '';
  actionError = '';

  constructor(private readonly jobService: JobService) {}

  show(job?: Job): void {
    this.job = job;
    this.changes = { uploads: [], deletions: [] };
    this.saved = false;
    this.imageError = '';
    this.actionError = '';
    this.modal.show();
  }

  async save(draft: JobDraft): Promise<void> {
    if (this.pending || this.saved) return;
    this.pending = true;
    this.actionError = '';
    try {
      const result = await this.jobService.saveJob(
        draft,
        this.changes,
        this.job?.id
      );
      this.saved = true;
      if (result.imagesSaved) this.modal.close();
      else {
        this.actionError = 'job-card-modal.error.images';
        this.imageError = apiErrorMessage(result.imageError);
      }
    } catch (error) {
      this.actionError = jobDialogError(error, 'save');
    } finally {
      this.pending = false;
    }
  }
}
