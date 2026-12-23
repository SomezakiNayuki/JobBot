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
import { ReactiveFormsModule } from '@angular/forms';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TextareaComponent } from 'src/app/components/meta-components/form-components/textarea/textarea.component';
import { PromptComponent } from 'src/app/components/meta-components/prompt/prompt.component';
import { JobCommentComponent } from './job-comment.component';

describe('JobCommentComponent', () => {
  const api = 'http://localhost:8080/api/job';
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
      declarations: [JobCommentComponent, TextareaComponent, PromptComponent],
      imports: [
        ReactiveFormsModule,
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
    http
      .expectOne({ method: 'GET', url: api + '/get/7/comments' })
      .flush(comments);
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

  it('shows the X only on the signed-in author’s rows and handles logout', fakeAsync(() => {
    load([question, reply]);
    const rows = root.querySelectorAll('.jb-job-comment-item');
    expect(rows[0].querySelector('.jb-i-close')).toBeNull();
    expect(rows[1].querySelector('.jb-i-close')).not.toBeNull();
    expect(rows[1].textContent.trim()).toBe('Alice replied to Bob: Today');
    store.setState({ user: { user: null } });
    fixture.detectChanges();
    expect(root.querySelector('.jb-i-close, .jb-i-reply, textarea')).toBeNull();
    expect(root.querySelectorAll('.jb-job-comment-item').length).toBe(2);
  }));

  it('posts once, clears a successful draft and skips blank comments', fakeAsync(() => {
    load([]);
    type('  ');
    click('.jb-comment-submit-button');
    http.expectNone(api + '/addComment/7');
    const textarea = type(' Hello ');
    click('.jb-comment-submit-button');
    click('.jb-comment-submit-button');
    const request = http.expectOne({
      method: 'POST',
      url: api + '/addComment/7',
    });
    expect(request.request.withCredentials).toBeTrue();
    expect(request.request.body.content).toBe('Hello');
    expect(request.request.body.replyToUserId).toBeUndefined();
    request.flush({
      payload: { id: 12, author: alice, content: 'Hello', replyToUser: null },
    });
    flushMicrotasks();
    fixture.detectChanges();
    expect(textarea.value).toBe('');
    expect(root.querySelector('.jb-job-comment').textContent.trim()).toBe(
      'Alice: Hello'
    );
  }));

  it('replies to the selected author and deletes just the saved reply', fakeAsync(() => {
    load([question]);
    click('.jb-i-reply');
    type('Today');
    click('.jb-comment-submit-button');
    const request = http.expectOne(api + '/addComment/7');
    expect(request.request.body).toEqual({
      authorId: 1,
      content: 'Today',
      replyToUserId: 2,
    });
    request.flush({ payload: reply });
    flushMicrotasks();
    fixture.detectChanges();
    expect(root.textContent).toContain('Alice replied to Bob: Today');
    expect(root.querySelector('.jb-i-reply.rotated')).toBeNull();
    click('.jb-i-close');
    const deletion = http.expectOne({
      method: 'DELETE',
      url: api + '/deleteComment/7/1/11',
    });
    expect(deletion.request.withCredentials).toBeTrue();
    deletion.flush({});
    flushMicrotasks();
    fixture.detectChanges();
    expect(root.textContent).toContain('Bob: When?');
    expect(root.textContent).not.toContain('Today');
  }));

  it('keeps the draft and existing rows when requests fail', fakeAsync(() => {
    load([reply]);
    click('.jb-i-reply');
    const textarea = type('Draft');
    click('.jb-comment-submit-button');
    http
      .expectOne(api + '/addComment/7')
      .flush({}, { status: 401, statusText: 'Unauthorized' });
    flushMicrotasks();
    fixture.detectChanges();
    expect(textarea.value).toBe('Draft');
    expect(root.querySelector('jb-prompt')).not.toBeNull();
    click('.jb-i-close');
    http
      .expectOne(api + '/deleteComment/7/1/11')
      .flush({}, { status: 403, statusText: 'Forbidden' });
    flushMicrotasks();
    fixture.detectChanges();
    expect(root.textContent).toContain('Alice replied to Bob: Today');
  }));
});
