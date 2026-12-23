import { UserActions } from './user.action';
import { UserReducer } from './user.reducer';

describe('UserReducer', () => {
  const user = { id: 2, username: 'Alex', email: 'alex@example.com' };

  it('stores the authenticated user', () => {
    const state = UserReducer(undefined, UserActions.preserveUser({ user }));

    expect(state.user).toEqual(user);
  });

  it('does not retain a profile after logout', () => {
    const state = UserReducer({ user }, UserActions.clearUser());

    expect(state.user).toBeNull();
  });
});
