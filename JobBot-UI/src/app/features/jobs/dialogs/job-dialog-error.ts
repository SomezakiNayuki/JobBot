export function jobDialogError(
  code: number,
  action: 'accept' | 'status' | 'save'
): string {
  if (code === 401 || code === 403) return 'job-card-modal.error.session';
  if (code === 404 || code === 409) return 'job-card-modal.error.unavailable';
  return `job-card-modal.error.${action}`;
}
