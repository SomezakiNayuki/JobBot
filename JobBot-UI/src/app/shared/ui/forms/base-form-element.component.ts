import { Directive, Input } from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';

@Directive()
export abstract class BaseFormElementComponent<T = string>
  implements ControlValueAccessor
{
  @Input() placeholder = '';
  @Input() border = true;
  @Input() width = '100%';
  @Input() height = '50px';

  protected value: T | null = null;
  protected disabled = false;
  protected onTouched: () => void = () => {};
  private onChange: (value: T | null) => void = () => {};

  writeValue(value: T | null): void {
    this.value = value;
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
  }

  protected updateValue(value: T | null): void {
    this.value = value;
    this.onChange(value);
  }
}
