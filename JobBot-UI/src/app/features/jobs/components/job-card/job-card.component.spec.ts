import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';

import { makeJob } from 'src/app/features/jobs/testing/job.fixture';

import { JobImagesService } from '../../data-access/job-images.service';
import { JobCardComponent } from './job-card.component';

describe('JobCardComponent', () => {
  it('emits a click without creating a dialog or loading the store', () => {
    TestBed.configureTestingModule({
      imports: [JobCardComponent, TranslateModule.forRoot()],
      providers: [
        { provide: JobImagesService, useValue: { load: async () => [] } },
      ],
    });
    const fixture = TestBed.createComponent(JobCardComponent);
    fixture.componentRef.setInput('job', makeJob());
    const open = spyOn(fixture.componentInstance.open, 'emit');
    fixture.detectChanges();
    expect(open).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('jb-modal')).toBeNull();
    fixture.nativeElement.querySelector('button').click();
    expect(open).toHaveBeenCalledTimes(1);
  });
});
