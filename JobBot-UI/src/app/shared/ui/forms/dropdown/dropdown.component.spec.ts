import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DropdownComponent } from './dropdown.component';

describe('DropdownComponent', () => {
  let fixture: ComponentFixture<DropdownComponent>;
  let dropdown: DropdownComponent;
  let button: HTMLButtonElement;
  let change: jasmine.Spy;

  beforeEach(() => {
    fixture = TestBed.createComponent(DropdownComponent);
    dropdown = fixture.componentInstance;
    dropdown.actionList = ['Sydney', 'Perth'];
    dropdown.placeholder = 'Location';
    change = jasmine.createSpy('change');
    dropdown.registerOnChange(change);
    fixture.detectChanges();
    button = fixture.nativeElement.querySelector('button');
  });

  describe('onTyping', () => {
    it('finds options ignoring case', () => {
      dropdown.onTyping('SYD');

      expect(dropdown.filteredActionList).toEqual(['Sydney']);
      expect(dropdown.collapsed).toBeFalse();
    });

    it('closes the list for unmatched input', () => {
      dropdown.onTyping('London');

      expect(dropdown.filteredActionList).toEqual([]);
      expect(dropdown.collapsed).toBeTrue();
    });
  });

  describe('select', () => {
    it('reports a selection and closes the list', () => {
      dropdown.collapsed = false;
      dropdown.select('Perth');

      expect(change).toHaveBeenCalledOnceWith('Perth');
      expect(dropdown.collapsed).toBeTrue();
    });

    it('prevents selection while disabled', () => {
      dropdown.setDisabledState(true);
      fixture.detectChanges();
      button.click();
      fixture.detectChanges();

      expect(button.disabled).toBeTrue();
      expect(fixture.nativeElement.querySelector('li')).toBeNull();
      expect(change).not.toHaveBeenCalled();
    });
  });

  describe('writeValue', () => {
    it('shows the selected value without reporting an edit', () => {
      dropdown.writeValue('Sydney');
      fixture.detectChanges();

      expect(button.textContent).toContain('Sydney');
      expect(change).not.toHaveBeenCalled();
    });

    it('restores the placeholder when the selection is cleared', () => {
      dropdown.writeValue('Sydney');
      fixture.detectChanges();
      dropdown.collapsed = false;
      dropdown.writeValue(null);
      fixture.detectChanges();

      expect(button.textContent.trim()).toBe('Location');
      expect(dropdown.collapsed).toBeTrue();
    });
  });
});
