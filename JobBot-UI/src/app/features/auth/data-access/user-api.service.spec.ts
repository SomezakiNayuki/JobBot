import { UserApiService } from './user-api.service';

describe('UserApiService', () => {
  const api = new UserApiService();
  const base = api.getBaseServerURL() + '/api/user';

  it('uses different endpoints for registration, login and logout', () => {
    expect(api.getCreateUserURL()).toBe(base + '/create');
    expect(api.getAuthenticateUserURL()).toBe(base + '/authenticate');
    expect(api.getLogoutURL()).toBe(base + '/logout');
  });

  it('looks up only the requested profile', () => {
    expect(api.getGetUserURL(2)).toBe(api.getBaseServerURL() + '/api/users/2');
    expect(api.getGetUserURL(2)).not.toBe(api.getGetUserURL(3));
  });
});
