import { makeJob } from 'src/app/features/jobs/testing/job.fixture';

import { JobListComponent } from './job-list.component';

describe('JobListComponent', () => {
  let list: JobListComponent;

  beforeEach(() => {
    list = new JobListComponent();
    list.jobs = [makeJob(), makeJob({ id: 8, pay: 150 })];
  });

  describe('applyFilters', () => {
    it('excludes jobs below the minimum pay', () => {
      list.applyFilters({ minPay: 100 });

      expect(list.rows.map((row) => row.job.id)).toEqual([8]);
    });

    it('restores excluded jobs when the minimum pay is lowered', () => {
      list.applyFilters({ minPay: 100 });
      list.applyFilters({ minPay: 25 });

      expect(list.rows.map((row) => row.job.id)).toEqual([7, 8]);
    });

    it('shows no rows if the filter excludes every job', () => {
      list.applyFilters({ minPay: 200 });

      expect(list.rows).toEqual([]);
    });
  });

  describe('ngOnChanges', () => {
    it('reapplies the filter when the store replaces jobs', () => {
      list.applyFilters({ minPay: 100 });
      list.jobs = [makeJob({ id: 8, pay: 40 }), makeJob({ id: 9, pay: 120 })];
      list.ngOnChanges();
      expect(list.rows.map((row) => row.job.id)).toEqual([9]);
    });

    it('handles an empty list', () => {
      list.jobs = [];
      list.ngOnChanges();
      expect(list.rows).toEqual([]);
    });
  });

  describe('trackJob', () => {
    beforeEach(() => {
      list.ngOnChanges();
    });

    it('keeps the same ID after a row moves', () => {
      const [first] = list.rows;

      expect(list.trackJob(1, first)).toBe(first.job.id);
    });

    it('distinguishes different jobs at the same position', () => {
      const [first, second] = list.rows;

      expect(list.trackJob(0, first)).not.toBe(list.trackJob(0, second));
    });
  });
});
