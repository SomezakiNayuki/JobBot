import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';

import { apiErrorMessage } from 'src/app/core/api/api-error';
import { UserSelectors } from 'src/app/features/auth/store/user.selectors';
import { JobService } from 'src/app/features/jobs/data-access/job.service';
import { TextareaComponent } from 'src/app/shared/ui/forms/textarea/textarea.component';
import { PromptComponent } from 'src/app/shared/ui/prompt/prompt.component';
import { JobComment } from 'src/models/job-comment.model';

class CommentDraft {
  readonly text = new FormControl('', { nonNullable: true });
  pending = false;
  error = '';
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
    PromptComponent,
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
  loadError = '';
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
    this.loadError = '';
    try {
      const comments = await this.jobService.getComments(jobId);
      if (this.jobId === jobId) {
        this.rows = comments.map((comment) => new CommentRow(comment));
        this.loaded = true;
      }
    } catch (error) {
      if (this.jobId === jobId)
        this.loadError = apiErrorMessage(error, 'job-comment.error.load');
    }
  }

  async submit(draft: CommentDraft): Promise<void> {
    const user = this.user();
    const content = draft.text.value.trim();
    if (!user || !content || draft.pending) return;
    if (content.length > 255) {
      draft.error = 'job-comment.error.length';
      return;
    }

    const jobId = this.jobId;
    const row = draft instanceof CommentRow ? draft : null;
    draft.pending = true;
    draft.error = '';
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
    } catch (error) {
      draft.error = this.errorKey(error, 'save');
    } finally {
      draft.pending = false;
    }
  }

  async remove(row: CommentRow): Promise<void> {
    const user = this.user();
    if (!user || user.id !== row.comment.author.id || row.pending) return;

    row.pending = true;
    row.error = '';
    try {
      await this.jobService.deleteComment(this.jobId, row.comment.id);
      this.rows = this.rows.filter((item) => item !== row);
    } catch (error) {
      row.error = this.errorKey(error, 'delete');
    } finally {
      row.pending = false;
    }
  }

  private errorKey(
    error: { status?: number },
    action: 'save' | 'delete'
  ): string {
    return apiErrorMessage(
      error,
      error?.status === 401
        ? 'job-comment.error.session'
        : 'job-comment.error.' + action
    );
  }
}
