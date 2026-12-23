import Time from 'src/models/time.model';

import {
  calculateTimeDifferenceInDays,
  compareDate,
  convertDateStringToTimeObject,
  dateToTime,
} from './time.util';

describe('compareDate', () => {
  const today = new Time([2027, 6, 10, 12, 30]);

  it('ignores the time within a day', () => {
    expect(compareDate(today, new Time([2027, 6, 10, 0, 0]))).toBe(0);
  });

  it('orders dates by year, month and day', () => {
    for (const earlier of ['2026-12-31', '2027-05-31', '2027-06-09']) {
      const date = convertDateStringToTimeObject(earlier);
      expect(compareDate(date, today)).withContext(earlier).toBeLessThan(0);
      expect(compareDate(today, date)).withContext(earlier).toBeGreaterThan(0);
    }
  });
});

describe('convertDateStringToTimeObject', () => {
  it('reads an ISO date at midnight', () => {
    expect(convertDateStringToTimeObject('2027-06-01')).toEqual(
      new Time([2027, 6, 1, 0, 0])
    );
  });

  it('also accepts unpadded days and months', () => {
    expect(convertDateStringToTimeObject('2027-6-1')).toEqual(
      new Time([2027, 6, 1, 0, 0])
    );
  });
});

describe('dateToTime', () => {
  it('converts local dates using one-based months', () => {
    expect(dateToTime(new Date(2027, 0, 1, 14, 30))).toEqual(
      new Time([2027, 1, 1, 14, 30])
    );
  });

  it('drops seconds without rolling over to tomorrow', () => {
    expect(dateToTime(new Date(2027, 11, 31, 23, 59, 59))).toEqual(
      new Time([2027, 12, 31, 23, 59])
    );
  });
});

describe('calculateTimeDifferenceInDays', () => {
  const jan = new Time([2027, 1, 31, 12, 0]);
  const feb = new Time([2027, 2, 1, 12, 0]);

  it('counts a full day across a month boundary', () => {
    expect(calculateTimeDifferenceInDays(feb, jan)).toBe(1);
  });

  it('returns a negative count for an overdue job', () => {
    expect(calculateTimeDifferenceInDays(jan, feb)).toBe(-1);
  });
});
