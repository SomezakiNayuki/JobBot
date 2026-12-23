import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import Job from 'src/models/job.model';

@Component({
  standalone: true,
  imports: [TranslateModule],
  selector: 'jb-job-summary',
  templateUrl: './job-summary.component.html',
  styleUrls: ['./job-summary.component.css'],
})
export class JobSummaryComponent {
  @Input({ required: true }) job: Job;
}
