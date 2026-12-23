import { createFeatureSelector, createSelector } from '@ngrx/store';

import UserState from './user.state';

const userFeature = createFeatureSelector<UserState>('user');

const user = createSelector(userFeature, (state) => state.user);

export const UserSelectors = {
  user,
};
