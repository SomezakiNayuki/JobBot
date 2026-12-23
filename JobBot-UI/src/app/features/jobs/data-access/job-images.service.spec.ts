import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { JobImagesService } from './job-images.service';

describe('JobImagesService', () => {
  const api = 'http://localhost:8080/api/job';
  let images: JobImagesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    images = TestBed.inject(JobImagesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  describe('load', () => {
    it('converts stored images to display URLs', async () => {
      const result = images.load(7);
      http.expectOne(api + '/get/7/images').flush([{ id: 2, image: 'abc' }]);
      expect(await result).toEqual([
        { id: 2, url: 'data:image/jpeg;base64,abc' },
      ]);
    });

    it('rejects a failed image request', async () => {
      const result = images.load(7);
      http
        .expectOne(api + '/get/7/images')
        .flush({}, { status: 404, statusText: 'Missing' });
      await expectAsync(result).toBeRejected();
    });
  });

  describe('save', () => {
    it('uploads files and removes stored images', async () => {
      const file = new File(['data'], 'a.jpg');
      const result = images.save(7, { uploads: [file], deletions: [2] });
      const request = http.expectOne(api + '/uploadImage/7');
      expect(request.request.body.get('file')).toBe(file);
      request.flush({});
      http
        .expectOne({ method: 'DELETE', url: api + '/deleteImage/7/2' })
        .flush({});
      expect(await result).toBeTrue();
    });

    it('reports partial failure after the other changes finish', async () => {
      const result = images.save(7, { uploads: [], deletions: [2, 3] });
      http.expectOne(api + '/deleteImage/7/2').flush({});
      http
        .expectOne(api + '/deleteImage/7/3')
        .flush({}, { status: 500, statusText: 'Offline' });
      expect(await result).toBeFalse();
    });
  });
});
