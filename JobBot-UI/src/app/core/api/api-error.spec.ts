import { apiErrorMessage } from './api-error';

describe('apiErrorMessage', () => {
  it('includes detail and field messages from Spring validation paths', () => {
    expect(
      apiErrorMessage({
        error: {
          code: 'INVALID_REQUEST',
          detail: 'Check the fields.',
          errors: {
            'register.input.idCardNumber': 'too long',
            email: 'invalid',
          },
        },
      })
    ).toBe('Check the fields. Id card number: too long · Email: invalid');
  });

  it('falls back for network errors and non-problem responses', () => {
    for (const error of [
      null,
      { status: 0 },
      { error: '<html>Offline</html>' },
      { error: { detail: ' ', errors: { pay: null } } },
    ]) {
      expect(apiErrorMessage(error, 'Try again')).toBe('Try again');
    }
  });
});
