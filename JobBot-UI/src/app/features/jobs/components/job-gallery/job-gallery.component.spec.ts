import { makeJob } from 'src/app/features/jobs/testing/job.fixture';

import { JobImagesService } from '../../data-access/job-images.service';
import { JobGalleryComponent } from './job-gallery.component';

describe('JobGalleryComponent', () => {
  let files: jasmine.SpyObj<JobImagesService>;
  let gallery: JobGalleryComponent;

  beforeEach(() => {
    files = jasmine.createSpyObj('JobImagesService', ['load']);
    gallery = new JobGalleryComponent(files);
    gallery.editMode = true;
  });

  function selectFile(file: File): void {
    const input = document.createElement('input');
    input.type = 'file';
    const files = new DataTransfer();
    files.items.add(file);
    input.files = files.files;
    input.onchange = (event) => gallery.onImageSelected(event);
    input.dispatchEvent(new Event('change'));
  }

  describe('ngOnChanges', () => {
    it('loads stored images for an existing job', async () => {
      gallery.job = makeJob();
      files.load.and.resolveTo([{ id: 4, url: 'image.jpg' }]);
      await gallery.ngOnChanges();
      expect(gallery.images).toEqual([{ id: 4, url: 'image.jpg' }]);
    });

    it('starts empty for a new job without a request', async () => {
      await gallery.ngOnChanges();
      expect(files.load).not.toHaveBeenCalled();
      expect(gallery.images).toEqual([]);
    });

    it('clears previous images if loading the next job fails', async () => {
      const error = new Error('Offline');
      gallery.images = [{ id: 4, url: 'previous.jpg' }];
      gallery.job = makeJob({ id: 8 });
      files.load.and.rejectWith(error);

      await gallery.ngOnChanges();

      expect(gallery.images).toEqual([]);
      expect(gallery.error).toBe('job-gallery.error.load');
    });
  });

  describe('triggerImageInput', () => {
    it('opens the file picker when available', () => {
      const input = document.createElement('input');
      const click = spyOn(input, 'click');
      gallery.triggerImageInput(input);

      expect(click).toHaveBeenCalledTimes(1);
    });

    it('ignores a missing file input', () => {
      expect(() => gallery.triggerImageInput(null)).not.toThrow();
    });
  });

  describe('onImageSelected', () => {
    it('queues an upload for a local image', () => {
      const file = new File(['photo'], 'photo.jpg', { type: 'image/jpeg' });
      spyOn(URL, 'createObjectURL').and.returnValue('blob:preview');
      const emit = spyOn(gallery.changes, 'emit');
      selectFile(file);
      expect(emit).toHaveBeenCalledOnceWith({ uploads: [file], deletions: [] });
    });

    it('rejects unsupported images before upload', () => {
      selectFile(new File(['gif'], 'image.gif', { type: 'image/gif' }));
      expect(gallery.images).toEqual([]);
      expect(gallery.error).toBe('job-gallery.error.file');
    });

    it('ignores non-image files', () => {
      const emit = spyOn(gallery.changes, 'emit');
      const file = new File(['text'], 'readme.txt', { type: 'text/plain' });
      selectFile(file);
      expect(emit).not.toHaveBeenCalled();
    });
  });

  describe('deleteImage', () => {
    it('queues deletion of a stored image', () => {
      const emit = spyOn(gallery.changes, 'emit');
      gallery.images = [{ id: 4, url: 'image.jpg' }];
      gallery.deleteImage(4);
      expect(emit).toHaveBeenCalledWith({ uploads: [], deletions: [4] });
      expect(gallery.images).toEqual([]);
    });

    it('keeps stored images in view mode', () => {
      gallery.images = [{ id: 4, url: 'image.jpg' }];
      gallery.editMode = false;
      gallery.deleteImage(4);
      expect(gallery.images.length).toBe(1);
    });
  });

  describe('ngOnDestroy', () => {
    it('releases local preview URLs', () => {
      const release = spyOn(URL, 'revokeObjectURL');
      const file = new File(['photo'], 'photo.jpg');
      gallery.images = [{ id: -1, url: 'blob:preview', file }];

      gallery.ngOnDestroy();

      expect(release).toHaveBeenCalledOnceWith('blob:preview');
    });

    it('leaves server URLs intact', () => {
      const release = spyOn(URL, 'revokeObjectURL');
      gallery.images = [{ id: 4, url: 'image.jpg' }];

      gallery.ngOnDestroy();

      expect(release).not.toHaveBeenCalled();
    });
  });
});
