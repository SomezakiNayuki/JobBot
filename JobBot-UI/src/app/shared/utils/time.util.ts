import Time from 'src/models/time.model';

/**
 * Compare two Time objects.
 *
 * @param time1 time1
 * @param time2 time2
 * @returns negative number if time1 is earlier than time2, positive number if time1 is later than time2, 0 if they are the same day
 */
const compareDate = (time1: Time, time2: Time): number => {
  const [year1, month1, day1] = [time1.year, time1.month, time1.day];
  const [year2, month2, day2] = [time2.year, time2.month, time2.day];

  if (year1 !== year2) return year1 - year2;
  if (month1 !== month2) return month1 - month2;
  return day1 - day2;
};

const convertDateStringToTimeObject = (dateString: string): Time => {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Time([year, month, day, 0, 0]);
};

const dateToTime = (date: Date): Time => {
  return new Time([
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
  ]);
};

const calculateTimeDifferenceInDays = (time1: Time, time2: Time): number => {
  // Compare calendar values without local daylight-saving offsets.
  const minutes = (t: Time) =>
    Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute) / 60000;
  return Math.floor((minutes(time1) - minutes(time2)) / 1440);
};

export {
  compareDate,
  convertDateStringToTimeObject,
  dateToTime,
  calculateTimeDifferenceInDays,
};
