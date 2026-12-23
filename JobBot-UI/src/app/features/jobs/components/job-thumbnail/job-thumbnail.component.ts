import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges } from '@angular/core';

import { AvatarComponent } from 'src/app/shared/ui/avatar/avatar.component';
import Job from 'src/models/job.model';

import { JobImagesService } from '../../data-access/job-images.service';

@Component({
  standalone: true,
  imports: [CommonModule, AvatarComponent],
  selector: 'jb-job-thumbnail',
  templateUrl: './job-thumbnail.component.html',
  styleUrls: ['./job-thumbnail.component.css'],
})
export class JobThumbnailComponent implements OnChanges {
  @Input({ required: true }) job: Job;
  url?: string;

  constructor(private readonly images: JobImagesService) {}

  async ngOnChanges(): Promise<void> {
    const job = this.job;
    this.url = undefined;
    try {
      const files = await this.images.load(job.id);
      if (this.job === job) this.url = files[0]?.url;
    } catch {
      // Keep the placeholder when a preview is unavailable.
    }
  }
}
