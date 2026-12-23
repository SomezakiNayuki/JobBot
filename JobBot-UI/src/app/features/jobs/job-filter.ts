import Job from 'src/models/job.model';

export interface JobFilters {
  location?: string;
  minPay?: number;
  maxPay?: number;
  from?: string;
  to?: string;
}

export function filterJobs(jobs: Job[], filters: JobFilters): Job[] {
  const { location, minPay, maxPay, from, to } = filters;
  const search = location?.trim().toLowerCase();
  return jobs.filter((job) => {
    if (search && !job.location.toLowerCase().includes(search)) return false;
    if (minPay != null && job.pay < minPay) return false;
    if (maxPay != null && job.pay > maxPay) return false;
    // Both the picker and Time use zero-padded YYYY-MM-DD dates.
    const date = job.time.toDateString();
    return (!from || date >= from) && (!to || date <= to);
  });
}
