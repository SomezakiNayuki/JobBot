import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';

import { UserService } from 'src/app/features/auth/data-access/user.service';
import User from 'src/models/user.model';

import { MainPageComponent } from './main-page.component';

describe('MainPageComponent', () => {
  let page: MainPageComponent;
  let users: jasmine.SpyObj<UserService>;
  let session: BehaviorSubject<User | null>;

  beforeEach(() => {
    session = new BehaviorSubject<User | null>(null);
    users = jasmine.createSpyObj('UserService', [
      'autoLogin',
      'getUser$',
      'logout',
    ]);
    users.getUser$.and.returnValue(session);
    page = TestBed.runInInjectionContext(() => new MainPageComponent(users));
  });

  it('tries to restore the session on startup', () => {
    page.ngOnInit();
    expect(users.autoLogin).toHaveBeenCalledTimes(1);
    expect(page.user()).toBeNull();
  });

  it('keeps the current user visible when the session is restored', () => {
    const user = new User();
    users.autoLogin.and.callFake(async () => session.next(user));

    page.ngOnInit();

    expect(page.user()).toBe(user);
  });

  it('reflects sign-in and clears the displayed user on logout', () => {
    const user = new User();
    session.next(user);
    expect(page.user()).toBe(user);
    session.next(null);
    expect(page.user()).toBeNull();
  });

  it('closes the sidebar and logs out without reopening it', () => {
    page.isSideBarEnabled = true;
    page.logout();
    expect(page.isSideBarEnabled).toBeFalse();
    expect(users.logout).toHaveBeenCalledTimes(1);
  });

  it('keeps the sidebar closed when logging out from another screen', () => {
    page.logout();

    expect(page.isSideBarEnabled).toBeFalse();
    expect(users.logout).toHaveBeenCalledTimes(1);
  });
});
