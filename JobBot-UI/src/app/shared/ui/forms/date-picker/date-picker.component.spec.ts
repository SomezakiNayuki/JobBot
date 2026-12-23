import { DatePickerComponent } from './date-picker.component';

describe('DatePickerComponent', () => {
  let picker: DatePickerComponent;

  beforeEach(() => {
    picker = new DatePickerComponent();
  });

  describe('writeValue', () => {
    it('reads a formatted date from the form', () => {
      picker.writeValue('2027-06-01');
      expect(picker.selectedDate).toEqual(new Date('2027-06-01T00:00:00'));
    });

    it('clears the displayed value when reset', () => {
      picker.writeValue('2027-06-01');
      picker.writeValue(null);
      expect(picker.selectedDate).toBeNull();
    });
  });

  describe('onDateChange', () => {
    it('emits a padded local date after selection', () => {
      const change = jasmine.createSpy('change');
      picker.registerOnChange(change);
      picker.onDateChange(new Date(2027, 5, 1, 14, 30));
      expect(change).toHaveBeenCalledOnceWith('2027-06-01');
    });

    it('emits null for an invalid selection', () => {
      const change = jasmine.createSpy('change');
      picker.registerOnChange(change);
      picker.onDateChange(new Date(NaN));
      expect(change).toHaveBeenCalledOnceWith(null);
    });
  });
});
