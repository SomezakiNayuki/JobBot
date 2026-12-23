import { createReducer, on } from '@ngrx/store';

import { UserActions } from './user.action';
import UserState from './user.state';

const initialState: UserState = {
  user: null,
};

export const UserReducer = createReducer(
  initialState,
  on(UserActions.preserveUser, (state, { user }) => ({ ...state, user: user })),
  on(UserActions.clearUser, (state) => ({ ...state, user: null }))
);
