import { CommonModule } from '@angular/common';
import { Component, forwardRef, Input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';

import { BaseFormElementComponent } from 'src/app/shared/ui/forms/base-form-element.component';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'jb-dropdown',
  templateUrl: './dropdown.component.html',
  styleUrls: ['./dropdown.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DropdownComponent),
      multi: true,
    },
  ],
})
export class DropdownComponent extends BaseFormElementComponent {
  @Input() actionList: string[] = [];
  @Input() type: 'select' | 'typeahead' = 'select';
  filteredActionList: string[] = [];
  collapsed = true;

  select(action: string): void {
    this.updateValue(action);
    this.onTouched();
    this.collapsed = true;
  }

  onTyping(value: string): void {
    this.updateValue(value);
    this.filteredActionList = this.actionList.filter((action) =>
      action.toLowerCase().includes(value.toLowerCase())
    );
    this.collapsed = !value || !this.filteredActionList.length;
  }

  override writeValue(value: string | null): void {
    super.writeValue(value);
    this.collapsed = true;
  }
}
