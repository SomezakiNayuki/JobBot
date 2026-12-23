import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InputComponent } from './input.component';

describe('InputComponent', () => {
  let fixture: ComponentFixture<InputComponent>;
  let control: InputComponent;
  let field: HTMLInputElement;
  let changed: jasmine.Spy;

  beforeEach(() => {
    fixture = TestBed.createComponent(InputComponent);
    control = fixture.componentInstance;
    changed = jasmine.createSpy('changed');
    control.registerOnChange(changed);
    fixture.detectChanges();
    field = fixture.nativeElement.querySelector('input');
  });

  describe('writeValue', () => {
    it('displays the model value without reporting an edit', () => {
      control.writeValue('Sample');
      fixture.detectChanges();

      expect(field.value).toBe('Sample');
      expect(changed).not.toHaveBeenCalled();
    });

    it('clears the field when the model resets', () => {
      control.writeValue('Sample');
      fixture.detectChanges();
      control.writeValue(null);
      fixture.detectChanges();

      expect(field.value).toBe('');
    });
  });

  describe('onInput', () => {
    it('reports typed text', () => {
      field.value = 'Hello';
      field.dispatchEvent(new Event('input'));

      expect(changed).toHaveBeenCalledOnceWith('Hello');
    });

    it('marks the field touched only on blur', () => {
      const touched = jasmine.createSpy('touched');
      control.registerOnTouched(touched);
      field.dispatchEvent(new Event('input'));
      expect(touched).not.toHaveBeenCalled();

      field.dispatchEvent(new Event('blur'));

      expect(touched).toHaveBeenCalledTimes(1);
    });

    it('preserves zero in a numeric field', () => {
      control.type = 'number';
      fixture.detectChanges();
      field.value = '0';
      field.dispatchEvent(new Event('input'));

      expect(changed).toHaveBeenCalledOnceWith(0);
    });

    it('emits null for an empty numeric field', () => {
      control.type = 'number';
      fixture.detectChanges();
      field.value = '';
      field.dispatchEvent(new Event('input'));

      expect(changed).toHaveBeenCalledOnceWith(null);
    });
  });

  describe('setDisabledState', () => {
    it('disables the native field', () => {
      control.setDisabledState(true);
      fixture.detectChanges();

      expect(field.disabled).toBeTrue();
    });

    it('allows editing again when re-enabled', () => {
      control.setDisabledState(true);
      fixture.detectChanges();
      control.setDisabledState(false);
      fixture.detectChanges();

      expect(field.disabled).toBeFalse();
    });
  });
});
