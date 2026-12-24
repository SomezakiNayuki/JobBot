// Spring returns ProblemDetail for both business and validation errors.
export function apiErrorMessage(error: unknown, fallback = ''): string {
  const problem = (error as { error?: { detail?: unknown; errors?: unknown } })
    ?.error;
  const detail =
    typeof problem?.detail === 'string' ? problem.detail.trim() : '';
  const fields: string[] = [];
  if (
    problem?.errors &&
    typeof problem.errors === 'object' &&
    !Array.isArray(problem.errors)
  ) {
    for (const [path, message] of Object.entries(problem.errors)) {
      if (typeof message !== 'string' || !message.trim()) continue;
      const field = path
        .split('.')
        .pop()
        .replace(/([A-Z])/g, ' $1')
        .toLowerCase();
      fields.push(
        field.charAt(0).toUpperCase() + field.slice(1) + ': ' + message.trim()
      );
    }
  }
  return [detail, fields.join(' · ')].filter(Boolean).join(' ') || fallback;
}
