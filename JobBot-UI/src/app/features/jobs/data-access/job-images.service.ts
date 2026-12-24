import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import ImageFile from 'src/common-types/image-file.type';
import { ImageChanges } from 'src/models/job-draft.model';

import { JobApiService } from './job-api.service';

interface ImageView {
  id: number;
  image: string;
}

export interface ImageSaveResult {
  imagesSaved: boolean;
  imageError?: unknown;
}

@Injectable({ providedIn: 'root' })
export class JobImagesService {
  constructor(
    private readonly api: JobApiService,
    private readonly http: HttpClient
  ) {}

  async load(jobId: number): Promise<ImageFile[]> {
    const files = await firstValueFrom(
      this.http.get<ImageView[]>(this.api.imagesURL(jobId))
    );
    return files.map((file) => ({
      id: file.id,
      url:
        (file.image.startsWith('iVBORw0KGgo')
          ? 'data:image/png;base64,'
          : 'data:image/jpeg;base64,') + file.image,
    }));
  }

  async save(jobId: number, changes: ImageChanges): Promise<ImageSaveResult> {
    const results = await Promise.allSettled([
      ...changes.deletions.map((id) =>
        firstValueFrom(
          this.http.delete<void>(this.api.imageURL(jobId, id), {
            withCredentials: true,
          })
        )
      ),
      ...changes.uploads.map((file) => {
        const body = new FormData();
        body.append('file', file);
        return firstValueFrom(
          this.http.post<ImageView>(this.api.imagesURL(jobId), body, {
            withCredentials: true,
          })
        );
      }),
    ]);
    const failure = results.find(
      (result): result is PromiseRejectedResult => result.status === 'rejected'
    );
    return failure
      ? { imagesSaved: false, imageError: failure.reason }
      : { imagesSaved: true };
  }
}
