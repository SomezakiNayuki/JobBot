import { makeJob } from 'src/app/features/jobs/testing/job.fixture';

import { JobImagesService } from '../../data-access/job-images.service';
import { JobThumbnailComponent } from './job-thumbnail.component';

describe('JobThumbnailComponent', () => {
  let files: jasmine.SpyObj<JobImagesService>;
  let preview: JobThumbnailComponent;

  beforeEach(() => {
    files = jasmine.createSpyObj('JobImagesService', ['load']);
    preview = new JobThumbnailComponent(files);
    preview.job = makeJob();
  });

  it('uses the first image as the preview', async () => {
    files.load.and.resolveTo([
      { id: 1, url: 'first.jpg' },
      { id: 2, url: 'second.jpg' },
    ]);
    await preview.ngOnChanges();
    expect(preview.url).toBe('first.jpg');
  });

  it('clears the previous preview when the next job has no images', async () => {
    preview.url = 'previous.jpg';
    files.load.and.resolveTo([]);

    await preview.ngOnChanges();

    expect(preview.url).toBeUndefined();
  });

  it('keeps the placeholder if images cannot load', async () => {
    preview.url = 'previous.jpg';
    files.load.and.rejectWith(new Error('Offline'));
    await preview.ngOnChanges();
    expect(preview.url).toBeUndefined();
  });
});
