import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  standalone: true,
  imports: [CommonModule, TranslateModule],
  selector: 'jb-posted-job-options',
  templateUrl: './posted-job-options.component.html',
  styleUrls: ['./posted-job-options.component.css'],
})
export class PostedJobOptionsComponent {
  @Output() readonly edit = new EventEmitter<void>();

  @Output() readonly remove = new EventEmitter<void>();

  public isJobOptionsOpen: boolean = false;

  public toggleJobOptions(): void {
    this.isJobOptionsOpen = !this.isJobOptionsOpen;
  }
}
