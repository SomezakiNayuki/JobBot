import { CommonModule } from '@angular/common';
import { Component, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';

import { BaseFormElementComponent } from 'src/app/shared/ui/forms/base-form-element.component';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, BsDatepickerModule],
  selector: 'jb-date-picker',
  templateUrl: './date-picker.component.html',
  styleUrls: ['./date-picker.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DatePickerComponent),
      multi: true,
    },
  ],
})
export class DatePickerComponent extends BaseFormElementComponent {
  selectedDate: Date | null = null;

  override writeValue(value: string | null): void {
    super.writeValue(value);
    this.selectedDate = value ? new Date(value + 'T00:00:00') : null;
  }

  onDateChange(date: Date | null): void {
    this.selectedDate = date;
    this.updateValue(
      date && !isNaN(date.getTime()) ? this.formDate(date) : null
    );
    this.onTouched();
  }

  private formDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return [date.getFullYear(), month, day].join('-');
  }
}
