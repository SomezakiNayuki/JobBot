import { CommonModule } from '@angular/common';
import { Component, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { TimepickerModule } from 'ngx-bootstrap/timepicker';

import { BaseFormElementComponent } from 'src/app/shared/ui/forms/base-form-element.component';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, TimepickerModule],
  selector: 'jb-time-picker',
  templateUrl: './time-picker.component.html',
  styleUrls: ['./time-picker.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TimePickerComponent),
      multi: true,
    },
  ],
})
export class TimePickerComponent extends BaseFormElementComponent {
  selectedTime: Date | null = null;

  override writeValue(value: string | null): void {
    super.writeValue(value);
    this.selectedTime = value ? new Date('2000-01-01T' + value) : null;
  }

  onTimeChange(date: Date | null): void {
    this.selectedTime = date;
    this.updateValue(
      date && !isNaN(date.getTime()) ? date.toTimeString().slice(0, 5) : null
    );
    this.onTouched();
  }
}
