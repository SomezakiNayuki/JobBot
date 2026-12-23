import { Component, forwardRef, Input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';

import { BaseFormElementComponent } from 'src/app/shared/ui/forms/base-form-element.component';

@Component({
  standalone: true,
  selector: 'jb-input',
  templateUrl: './input.component.html',
  styleUrls: ['./input.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
})
export class InputComponent extends BaseFormElementComponent<string | number> {
  @Input() type = 'text';

  onInput(input: HTMLInputElement): void {
    if (this.type === 'number') {
      this.updateValue(input.value === '' ? null : input.valueAsNumber);
    } else {
      this.updateValue(input.value);
    }
  }
}
