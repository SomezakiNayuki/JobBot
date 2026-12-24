import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import {
  ComponentFixture,
  fakeAsync,
  flushMicrotasks,
  TestBed,
} from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { JobCommentComponent } from './job-comment.component';

describe('JobCommentComponent', () => {
  const api = 'http://localhost:8080/api/jobs';
  const alice = { id: 1, username: 'Alice' };
  const bob = { id: 2, username: 'Bob' };
  const question = { id: 10, author: bob, content: 'When?', replyToUser: null };
  const reply = { id: 11, author: alice, content: 'Today', replyToUser: bob };
  let fixture: ComponentFixture<JobCommentComponent>;
  let http: HttpTestingController;
  let store: MockStore;
  let root: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        JobCommentComponent,
        HttpClientTestingModule,
        TranslateModule.forRoot(),
      ],
      providers: [
        provideMockStore({ initialState: { user: { user: alice } } }),
      ],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      'job-comment.replied': '{{author}} replied to {{recipient}}: {{content}}',
    });
    translate.use('en');
    store = TestBed.inject(MockStore);
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(JobCommentComponent);
    root = fixture.nativeElement;
  });

  afterEach(() => http.verify());

  function load(comments: object[]) {
    fixture.componentRef.setInput('jobId', 7);
    fixture.detectChanges();
    http.expectOne({ method: 'GET', url: api + '/7/comments' }).flush(comments);
    flushMicrotasks();
    fixture.detectChanges();
  }

  function type(text: string) {
    const textarea = root.querySelector('textarea');
    textarea.value = text;
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    return textarea;
  }

  function click(selector: string) {
    root.querySelector<HTMLElement>(selector).click();
    fixture.detectChanges();
  }

  describe('ngOnChanges', () => {
    it('keeps the composer hidden if comments cannot load', fakeAsync(() => {
      fixture.componentRef.setInput('jobId', 7);
      fixture.detectChanges();
      http
        .expectOne(api + '/7/comments')
        .flush({}, { status: 500, statusText: 'Offline' });
      flushMicrotasks();
      fixture.detectChanges();
      expect(root.querySelector('jb-prompt')).toBeNull();
      expect(root.querySelector('textarea')).toBeNull();
    }));

    it('only lets the signed-in author delete a comment', fakeAsync(() => {
      load([question, reply]);
      const rows = root.querySelectorAll('.jb-job-comment-item');
      expect(rows[0].querySelector('.jb-i-close')).toBeNull();
      expect(rows[1].querySelector('.jb-i-close')).not.toBeNull();
      expect(rows[1].textContent.trim()).toBe('Alice replied to Bob: Today');
    }));

    it('hides actions after logout without removing comments', fakeAsync(() => {
      load([question, reply]);

      store.setState({ user: { user: null } });
      fixture.detectChanges();
      expect(
        root.querySelector('.jb-i-close, .jb-i-reply, textarea')
      ).toBeNull();
      expect(root.querySelectorAll('.jb-job-comment-item').length).toBe(2);
    }));
  });

  describe('submit', () => {
    it('ignores a blank comment', fakeAsync(() => {
      load([]);
      type('  ');

      click('.jb-comment-submit-button');

      http.expectNone(api + '/7/comments');
      expect(root.querySelector('.jb-job-comment')).toBeNull();
    }));

    it('rejects comments over 255 characters before posting', fakeAsync(() => {
      load([]);
      type('x'.repeat(256));

      click('.jb-comment-submit-button');

      http.expectNone(api + '/7/comments');
      expect(root.querySelector('jb-prompt')).toBeNull();
    }));

    it('posts once on a double click and clears the saved draft', fakeAsync(() => {
      load([]);
      const textarea = type(' Hello ');
      click('.jb-comment-submit-button');
      click('.jb-comment-submit-button');
      const request = http.expectOne({
        method: 'POST',
        url: api + '/7/comments',
      });
      expect(request.request.withCredentials).toBeTrue();
      expect(request.request.body.content).toBe('Hello');
      expect(request.request.body.replyToUserId).toBeUndefined();
      request.flush({
        id: 12,
        author: alice,
        content: 'Hello',
        replyToUser: null,
      });
      flushMicrotasks();
      fixture.detectChanges();
      expect(textarea.value).toBe('');
      expect(root.querySelector('.jb-job-comment').textContent.trim()).toBe(
        'Alice: Hello'
      );
    }));

    it('addresses the reply to the selected author', fakeAsync(() => {
      load([question]);
      click('.jb-i-reply');
      type('Today');
      click('.jb-comment-submit-button');
      const request = http.expectOne(api + '/7/comments');
      expect(request.request.body).toEqual({
        content: 'Today',
        replyToUserId: 2,
      });
      request.flush(reply);
      flushMicrotasks();
      fixture.detectChanges();
      expect(root.textContent).toContain('Alice replied to Bob: Today');
      expect(root.querySelector('.jb-i-reply.rotated')).toBeNull();
    }));

    it('keeps the draft if the session has expired', fakeAsync(() => {
      load([reply]);
      click('.jb-i-reply');
      const textarea = type('Draft');
      click('.jb-comment-submit-button');
      http
        .expectOne(api + '/7/comments')
        .flush({}, { status: 401, statusText: 'Unauthorized' });
      flushMicrotasks();
      fixture.detectChanges();
      expect(textarea.value).toBe('Draft');
      expect(root.querySelector('jb-prompt')).toBeNull();
    }));
  });

  describe('remove', () => {
    it('deletes only the selected reply', fakeAsync(() => {
      load([question, reply]);

      click('.jb-i-close');
      const deletion = http.expectOne({
        method: 'DELETE',
        url: api + '/7/comments/11',
      });
      expect(deletion.request.withCredentials).toBeTrue();
      deletion.flush({});
      flushMicrotasks();
      fixture.detectChanges();

      expect(root.textContent).toContain('Bob: When?');
      expect(root.textContent).not.toContain('Today');
    }));

    it('retains the comment when deletion is denied', fakeAsync(() => {
      load([reply]);

      click('.jb-i-close');
      http
        .expectOne(api + '/7/comments/11')
        .flush(
          { code: 'NOT_OWNER', detail: 'Only the owner can delete.' },
          { status: 403, statusText: 'Forbidden' }
        );
      flushMicrotasks();
      fixture.detectChanges();
      expect(root.textContent).toContain('Alice replied to Bob: Today');
      expect(root.textContent).not.toContain('Only the owner can delete.');
    }));
  });
});
