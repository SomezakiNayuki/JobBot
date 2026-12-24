import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';

import { UserSelectors } from 'src/app/features/auth/store/user.selectors';
import { JobService } from 'src/app/features/jobs/data-access/job.service';
import { TextareaComponent } from 'src/app/shared/ui/forms/textarea/textarea.component';
import { JobComment } from 'src/models/job-comment.model';

class CommentDraft {
  readonly text = new FormControl('', { nonNullable: true });
  pending = false;
}

class CommentRow extends CommentDraft {
  isReplyInputOpen = false;

  constructor(readonly comment: JobComment) {
    super();
  }
}

@Component({
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    TextareaComponent,
  ],
  selector: 'jb-job-comment',
  templateUrl: './job-comment.component.html',
  styleUrls: ['./job-comment.component.css'],
})
export class JobCommentComponent implements OnChanges {
  @Input() jobId: number;

  readonly user = this.store.selectSignal(UserSelectors.user);
  rows: CommentRow[] = [];
  post = new CommentDraft();
  loaded = false;

  constructor(
    private readonly jobService: JobService,
    private readonly store: Store
  ) {}

  async ngOnChanges(): Promise<void> {
    const jobId = this.jobId;
    this.rows = [];
    this.post = new CommentDraft();
    this.loaded = false;
    const comments = await this.jobService.getComments(jobId).catch(() => null);
    if (this.jobId !== jobId || !comments) return;
    this.rows = comments.map((comment) => new CommentRow(comment));
    this.loaded = true;
  }

  async submit(draft: CommentDraft): Promise<void> {
    const user = this.user();
    const content = draft.text.value.trim();
    if (!user || !content || draft.pending) return;
    if (content.length > 255) return;

    const jobId = this.jobId;
    const row = draft instanceof CommentRow ? draft : null;
    draft.pending = true;
    try {
      const saved = await this.jobService.addComment(
        jobId,
        content,
        row?.comment.author.id
      );
      if (this.jobId !== jobId) return;
      this.rows.push(new CommentRow(saved));
      draft.text.reset();
      if (row) row.isReplyInputOpen = false;
    } catch {
      // Keep the draft available for another attempt.
    } finally {
      draft.pending = false;
    }
  }

  async remove(row: CommentRow): Promise<void> {
    const user = this.user();
    if (!user || user.id !== row.comment.author.id || row.pending) return;

    row.pending = true;
    try {
      await this.jobService.deleteComment(this.jobId, row.comment.id);
      this.rows = this.rows.filter((item) => item !== row);
    } catch {
      // Leave the comment in place if deletion fails.
    } finally {
      row.pending = false;
    }
  }
}
