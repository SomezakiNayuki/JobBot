import { TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { makeJob } from 'src/app/features/jobs/testing/job.fixture';

import { JobSummaryComponent } from './job-summary.component';

describe('JobSummaryComponent', () => {
  it('renders summary fields without the editing controls or full description', () => {
    TestBed.configureTestingModule({
      imports: [JobSummaryComponent, TranslateModule.forRoot()],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      'job-detail.jobTitle': '{{title}}',
      'job-detail.pay': '{{pay}}',
    });
    translate.use('en');
    const fixture = TestBed.createComponent(JobSummaryComponent);
    const job = makeJob();
    fixture.componentRef.setInput('job', job);
    fixture.detectChanges();
    const content = fixture.nativeElement.textContent;
    expect(content).toContain(job.title);
    expect(content).toContain(String(job.pay));
    expect(content).not.toContain(job.description);
    expect(fixture.nativeElement.querySelector('form')).toBeNull();
  });
});
