import { TimePickerComponent } from './time-picker.component';

describe('TimePickerComponent', () => {
  let picker: TimePickerComponent;

  beforeEach(() => {
    picker = new TimePickerComponent();
  });

  describe('writeValue', () => {
    it('reads a formatted time from the form', () => {
      picker.writeValue('14:30');
      expect(picker.selectedTime).toEqual(new Date('2000-01-01T14:30:00'));
    });

    it('clears the displayed value when reset', () => {
      picker.writeValue('14:30');
      picker.writeValue(null);
      expect(picker.selectedTime).toBeNull();
    });
  });

  describe('onTimeChange', () => {
    it('emits a padded local time after selection', () => {
      const change = jasmine.createSpy('change');
      picker.registerOnChange(change);
      picker.onTimeChange(new Date(2027, 5, 1, 14, 30));
      expect(change).toHaveBeenCalledOnceWith('14:30');
    });

    it('emits null for an invalid selection', () => {
      const change = jasmine.createSpy('change');
      picker.registerOnChange(change);
      picker.onTimeChange(new Date(NaN));
      expect(change).toHaveBeenCalledOnceWith(null);
    });
  });
});
