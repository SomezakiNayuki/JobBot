import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
} from '@angular/core';

import { JobImagesService } from 'src/app/features/jobs/data-access/job-images.service';
import { AvatarComponent } from 'src/app/shared/ui/avatar/avatar.component';
import ImageFile from 'src/common-types/image-file.type';
import { ImageChanges } from 'src/models/job-draft.model';
import Job from 'src/models/job.model';

@Component({
  standalone: true,
  imports: [CommonModule, AvatarComponent],
  selector: 'jb-job-gallery',
  templateUrl: './job-gallery.component.html',
  styleUrls: ['./job-gallery.component.css'],
})
export class JobGalleryComponent implements OnChanges {
  @Input()
  public editMode: boolean = false;
  @Input()
  public job: Job;

  public images: ImageFile[] = [];

  @Output() readonly changes = new EventEmitter<ImageChanges>();
  private uploadIndex = -1;
  private imagesToDelete: ImageFile[] = [];

  constructor(private readonly imageService: JobImagesService) {}

  async ngOnChanges(): Promise<void> {
    this.releasePreviews();
    this.images = [];
    this.imagesToDelete = [];
    const job = this.job;
    if (!job) return;
    const files = await this.imageService.load(job.id).catch(() => []);
    if (this.job !== job) return;
    this.images = [...files, ...this.images];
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
    )
      return;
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
