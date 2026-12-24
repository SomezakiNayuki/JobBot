import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
} from '@angular/core';

import { TranslateModule } from '@ngx-translate/core';

import { apiErrorMessage } from 'src/app/core/api/api-error';
import { PromptComponent } from 'src/app/shared/ui/prompt/prompt.component';
import { JobImagesService } from 'src/app/features/jobs/data-access/job-images.service';
import { AvatarComponent } from 'src/app/shared/ui/avatar/avatar.component';
import ImageFile from 'src/common-types/image-file.type';
import { ImageChanges } from 'src/models/job-draft.model';
import Job from 'src/models/job.model';

@Component({
  standalone: true,
  imports: [CommonModule, AvatarComponent, PromptComponent, TranslateModule],
  selector: 'jb-job-gallery',
  templateUrl: './job-gallery.component.html',
  styleUrls: ['./job-gallery.component.css'],
})
export class JobGalleryComponent implements OnChanges {
  @Input()
  public editMode: boolean = false;
  @Input()
  public job: Job;

  error = '';
  public images: ImageFile[] = [];

  @Output() readonly changes = new EventEmitter<ImageChanges>();
  private uploadIndex = -1;
  private imagesToDelete: ImageFile[] = [];

  constructor(private readonly imageService: JobImagesService) {}

  async ngOnChanges(): Promise<void> {
    this.releasePreviews();
    this.error = '';
    this.images = [];
    this.imagesToDelete = [];
    const job = this.job;
    if (!job) return;
    try {
      const files = await this.imageService.load(job.id);
      if (this.job !== job) return;
      this.images = [...files, ...this.images];
    } catch (error) {
      if (this.job === job)
        this.error = apiErrorMessage(error, 'job-gallery.error.load');
    }
  }

  public triggerImageInput(imageInput: HTMLInputElement): void {
    if (imageInput) {
      imageInput.click();
    }
  }

  public onImageSelected(event: Event): void {
    const input: HTMLInputElement = event.target as HTMLInputElement;

    const file = input.files?.[0];
    if (!file) return;
    input.value = '';
    if (
      !['image/jpeg', 'image/png'].includes(file.type) ||
      file.size > 10 * 1024 * 1024
    ) {
      this.error = 'job-gallery.error.file';
      return;
    }
    this.error = '';
    const url = URL.createObjectURL(file);
    this.images.push({ id: this.uploadIndex--, file, url });
    this.emitChanges();
  }

  public deleteImage(id: number) {
    if (this.editMode) {
      const image = this.images.find((image) => image.id == id);
      if (image && !image.file) {
        this.imagesToDelete.push(image);
      }
      if (image?.file) URL.revokeObjectURL(image.url);
      this.images = this.images.filter((image) => image.id !== id);
      this.emitChanges();
    }
  }

  private emitChanges(): void {
    this.changes.emit({
      uploads: this.images
        .filter((image) => !!image.file)
        .map((image) => image.file),
      deletions: this.imagesToDelete.map((image) => image.id),
    });
  }

  ngOnDestroy(): void {
    this.releasePreviews();
  }

  private releasePreviews(): void {
    this.images
      .filter((image) => image.file)
      .forEach((image) => URL.revokeObjectURL(image.url));
  }
}
