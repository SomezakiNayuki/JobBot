import { JobApiService } from './job-api.service';

describe('JobApiService', () => {
  const api = new JobApiService();
  const base = api.getBaseServerURL() + '/api';

  it('keeps dashboard, posted and accepted lists distinct', () => {
    expect(api.jobsURL).toBe(base + '/jobs');
    expect(api.userJobsURL(2, 'posted')).toBe(base + '/users/2/jobs/posted');
    expect(api.userJobsURL(2, 'accepted')).toBe(
      base + '/users/2/jobs/accepted'
    );
  });

  it('scopes actions, images and comments to the requested job', () => {
    expect(api.jobURL(7)).toBe(base + '/jobs/7');
    expect(api.acceptURL(7)).toBe(base + '/jobs/7/accept');
    expect(api.statusURL(7)).toBe(base + '/jobs/7/status');
    expect(api.imagesURL(7)).toBe(base + '/jobs/7/images');
    expect(api.imageURL(7, 3)).toBe(base + '/jobs/7/images/3');
    expect(api.commentsURL(7)).toBe(base + '/jobs/7/comments');
    expect(api.commentURL(7, 9)).toBe(base + '/jobs/7/comments/9');
  });
});
