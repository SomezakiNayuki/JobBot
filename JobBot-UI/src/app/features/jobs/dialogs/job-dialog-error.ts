import { apiErrorMessage } from 'src/app/core/api/api-error';

export function jobDialogError(
  error: { status?: number },
  action: 'accept' | 'status' | 'save' | 'delete'
): string {
  const message = apiErrorMessage(error);
  if (message) return message;
  if (error?.status === 401) return 'job-card-modal.error.session';
  if (error?.status === 404 || (action === 'accept' && error?.status === 409))
    return 'job-card-modal.error.unavailable';
  return 'job-card-modal.error.' + action;
}
