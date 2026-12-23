import { JobApiService } from './job-api.service';

describe('JobApiService', () => {
  const api = new JobApiService();
  const base = api.getBaseServerURL() + '/api/job';

  it('keeps dashboard, posted and accepted lists distinct', () => {
    expect(api.getGetJobsURL()).toBe(base + '/get');
    expect(api.getGetPostedJobsByUserIdURL(2)).toBe(base + '/get/2');
    expect(api.getGetCurrentJobsByUserIdURL(2)).toBe(base + '/get/2/accepted');
  });

  it('keeps job mutations separate from the detail lookup', () => {
    expect(api.getCreateJobURL()).toBe(base + '/create');
    expect(api.getUpdateJobURL()).toBe(base + '/update');
    expect(api.getGetJobDetailURL(7)).toBe(base + '/get/7');
    expect(api.getDeleteJobURL(7)).toBe(base + '/delete/7');
    expect(api.getAcceptJobURL(7)).toBe(base + '/accept/7');
    expect(api.getSetJobStatusURL(7)).toBe(base + '/setStatus/7');
  });

  it('keeps comments scoped to the correct job and author', () => {
    expect(api.getCommentsURL(7)).toBe(base + '/get/7/comments');
    expect(api.getAddCommentURL(7)).toBe(base + '/addComment/7');
    expect(api.getDeleteCommentURL(7, 2, 9)).toBe(
      base + '/deleteComment/7/2/9'
    );
    expect(api.getDeleteCommentURL(7, 2, 9)).not.toBe(
      api.getDeleteCommentURL(7, 9, 2)
    );
  });

  it('uses the supplied job and image IDs in the correct order', () => {
    expect(api.getGetJobImageURL(7)).toBe(base + '/get/7/images');
    expect(api.getUploadImageURL(7)).toBe(base + '/uploadImage/7');
    expect(api.getDeleteJobImageURL(7, 3)).toBe(base + '/deleteImage/7/3');
    expect(api.getDeleteJobImageURL(7, 3)).not.toBe(
      api.getDeleteJobImageURL(3, 7)
    );
  });
});
