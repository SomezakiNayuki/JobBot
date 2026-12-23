import Time from './time.model';

describe('Time', () => {
  it('formats a date and a 24-hour time without changing two-digit values', () => {
    const time = new Time([2027, 12, 31, 14, 35]);

    expect(time.toDateString()).toBe('2027-12-31');
    expect(time.toTimeString()).toBe('14:35');
    expect(time.toString()).toBe('2027-12-31 14:35');
  });

  it('keeps leading zeros and midnight minutes', () => {
    const time = new Time([2027, 1, 2, 0, 5]);

    expect(time.toDateString()).toBe('2027-01-02');
    expect(time.toTimeString()).toBe('00:05');
    expect(time.toString()).toBe('2027-01-02 00:05');
  });
});
