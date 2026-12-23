import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import ImageFile from 'src/common-types/image-file.type';
import { ImageChanges } from 'src/models/job-draft.model';

import { JobApiService } from './job-api.service';

@Injectable({ providedIn: 'root' })
export class JobImagesService {
  constructor(
    private readonly api: JobApiService,
    private readonly http: HttpClient
  ) {}

  async load(jobId: number): Promise<ImageFile[]> {
    const files = await firstValueFrom(
      this.http.get<{ id: number; image: string }[]>(
        this.api.getGetJobImageURL(jobId)
      )
    );
    return files.map((file) => ({
      id: file.id,
      url: 'data:image/jpeg;base64,' + file.image,
    }));
  }

  async save(jobId: number, changes: ImageChanges): Promise<boolean> {
    const results = await Promise.allSettled([
      ...changes.deletions.map((id) =>
        firstValueFrom(
          this.http.delete(this.api.getDeleteJobImageURL(jobId, id))
        )
      ),
      ...changes.uploads.map((file) => {
        const body = new FormData();
        body.append('file', file);
        return firstValueFrom(
          this.http.post(this.api.getUploadImageURL(jobId), body)
        );
      }),
    ]);
    return results.every((result) => result.status === 'fulfilled');
  }
}
