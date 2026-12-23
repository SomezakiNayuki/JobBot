import { makeJob } from 'src/app/features/jobs/testing/job.fixture';
import JobStatusEnum from 'src/enums/job-status.enum';

import { JobDetailComponent } from './job-detail.component';

describe('JobDetailComponent', () => {
  let detail: JobDetailComponent;

  beforeEach(() => {
    detail = new JobDetailComponent();
    detail.job = makeJob({ jobStatusEnum: JobStatusEnum.IN_PROGRESS });
    detail.canChangeStatus = true;
  });

  describe('currentStatus', () => {
    it('shows the saved status', () => {
      expect(detail.currentStatus).toBe(JobStatusEnum.IN_PROGRESS);
    });

    it('falls back to posting when status is missing', () => {
      detail.job = makeJob({ jobStatusEnum: undefined });
      expect(detail.currentStatus).toBe(JobStatusEnum.POSTING);
    });
  });

  describe('toggleStatusDropdown', () => {
    it('opens the dropdown for an assigned worker', () => {
      detail.toggleStatusDropdown();
      expect(detail.isStatusDropdownOpen).toBeTrue();
    });

    it('keeps the dropdown closed for a viewer', () => {
      detail.canChangeStatus = false;
      detail.toggleStatusDropdown();
      expect(detail.isStatusDropdownOpen).toBeFalse();
    });
  });

  describe('selectStatus', () => {
    it('emits the chosen status and closes the dropdown', () => {
      const change = spyOn(detail.statusChange, 'emit');
      detail.isStatusDropdownOpen = true;
      detail.selectStatus(JobStatusEnum.COMPLETED);
      expect(change).toHaveBeenCalledOnceWith(JobStatusEnum.COMPLETED);
      expect(detail.isStatusDropdownOpen).toBeFalse();
    });

    it('ignores selection while a change is pending', () => {
      const change = spyOn(detail.statusChange, 'emit');
      detail.pending = true;
      detail.selectStatus(JobStatusEnum.DELAYED);
      expect(change).not.toHaveBeenCalled();
    });
  });
});
