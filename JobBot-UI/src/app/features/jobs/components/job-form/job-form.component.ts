import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { JOB_LOCATIONS } from 'src/app/features/jobs/job-locations';
import { DatePickerComponent } from 'src/app/shared/ui/forms/date-picker/date-picker.component';
import { DropdownComponent } from 'src/app/shared/ui/forms/dropdown/dropdown.component';
import { InputComponent } from 'src/app/shared/ui/forms/input/input.component';
import { TextareaComponent } from 'src/app/shared/ui/forms/textarea/textarea.component';
import { TimePickerComponent } from 'src/app/shared/ui/forms/time-picker/time-picker.component';
import { PromptComponent } from 'src/app/shared/ui/prompt/prompt.component';
import { JobDraft } from 'src/models/job-draft.model';
import Job from 'src/models/job.model';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    DatePickerComponent,
    DropdownComponent,
    InputComponent,
    PromptComponent,
    TextareaComponent,
    TimePickerComponent,
  ],
  selector: 'jb-job-form',
  templateUrl: './job-form.component.html',
  styleUrls: ['./job-form.component.css'],
})
export class JobFormComponent {
  @Input() formId?: string;
  @Output() readonly save = new EventEmitter<JobDraft>();
  submitted = false;
  readonly locations = JOB_LOCATIONS;
  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    pay: this.fb.control<number | null>(null, Validators.required),
    location: ['', Validators.required],
    date: ['', Validators.required],
    time: ['', Validators.required],
    description: ['', Validators.required],
  });

  constructor(private readonly fb: FormBuilder) {}

  @Input() set job(job: Job | undefined) {
    this.submitted = false;
    if (job) {
      const { title, pay, location, time, description } = job;
      this.form.reset({
        title,
        pay,
        location,
        description,
        date: time.toDateString(),
        time: time.toTimeString(),
      });
    } else {
      this.form.reset();
    }
  }

  submit(): void {
    this.submitted = true;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.save.emit(this.form.getRawValue());
  }
}
