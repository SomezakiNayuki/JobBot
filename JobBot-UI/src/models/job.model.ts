import JobStatusEnum from 'src/enums/job-status.enum';
import Time from 'src/models/time.model';

export default class Job {
  public id: number;
  public title: string;
  public description: string;
  public location: string;
  public pay: number;
  public time: Time;
  public status: JobStatusEnum;
  public available: boolean;
  public employerId: number;
  public employeeId: number | null;
}

export type JobView = Omit<Job, 'time'> & { time: string };
