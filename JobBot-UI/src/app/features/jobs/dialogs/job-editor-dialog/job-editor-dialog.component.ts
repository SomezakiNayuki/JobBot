import { NgIf } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { JobFormComponent } from 'src/app/features/jobs/components/job-form/job-form.component';
import { JobGalleryComponent } from 'src/app/features/jobs/components/job-gallery/job-gallery.component';
import { ModalComponent } from 'src/app/shared/ui/modal/modal.component';
import { PromptComponent } from 'src/app/shared/ui/prompt/prompt.component';
import { ImageChanges, JobDraft } from 'src/models/job-draft.model';
import Job from 'src/models/job.model';

import { JobService } from '../../data-access/job.service';

@Component({
  standalone: true,
  imports: [
    NgIf,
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
  invalidSchedule = false;

  constructor(private readonly jobService: JobService) {}

  show(job?: Job): void {
    this.invalidSchedule = false;
    this.job = job;
    this.changes = { uploads: [], deletions: [] };
    this.modal.show();
  }

  async save(draft: JobDraft): Promise<void> {
    if (this.pending) return;
    this.invalidSchedule = false;
    this.pending = true;
    try {
      await this.jobService.saveJob(draft, this.changes, this.job?.id);
      this.modal.close();
    } catch (error) {
      this.invalidSchedule =
        this.job?.id == null && error?.error?.code === 'INVALID_SCHEDULE';
    } finally {
      this.pending = false;
    }
  }
}
