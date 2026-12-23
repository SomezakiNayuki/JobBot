import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { JobFilters } from 'src/app/features/jobs/job-filter';
import { JOB_LOCATIONS } from 'src/app/features/jobs/job-locations';
import { DatePickerComponent } from 'src/app/shared/ui/forms/date-picker/date-picker.component';
import { DropdownComponent } from 'src/app/shared/ui/forms/dropdown/dropdown.component';
import { InputComponent } from 'src/app/shared/ui/forms/input/input.component';

type FilterPanel = 'pay' | 'location' | 'time';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    FormsModule,
    DatePickerComponent,
    DropdownComponent,
    InputComponent,
  ],
  selector: 'jb-jobs-filter',
  templateUrl: './jobs-filter.component.html',
  styleUrls: ['./jobs-filter.component.css'],
})
export class JobsFilterComponent {
  @Output() readonly filtersChange = new EventEmitter<JobFilters>();
  readonly locations = JOB_LOCATIONS;
  readonly opened = { pay: false, location: false, time: false };
  draft: JobFilters = {};
  private applied: JobFilters = {};

  // Panels can stay open together. Only commit the panel being confirmed.
  private panelValues(panel: FilterPanel, values: JobFilters): JobFilters {
    switch (panel) {
      case 'pay':
        return { minPay: values.minPay, maxPay: values.maxPay };
      case 'location':
        return { location: values.location };
      case 'time':
        return { from: values.from, to: values.to };
    }
  }

  apply(panel: FilterPanel): void {
    this.applied = { ...this.applied, ...this.panelValues(panel, this.draft) };
    this.opened[panel] = false;
    this.filtersChange.emit(this.applied);
  }

  clear(panel: FilterPanel): void {
    Object.assign(this.draft, this.panelValues(panel, {}));
    this.apply(panel);
  }

  cancel(panel: FilterPanel): void {
    Object.assign(this.draft, this.panelValues(panel, this.applied));
    this.opened[panel] = false;
  }
}
