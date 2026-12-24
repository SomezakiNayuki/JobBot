import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom } from 'rxjs';

import { UserActions } from '../store/user.action';
import { sessionInterceptor } from './session.interceptor';
import { UserService } from './user.service';

describe('UserService', () => {
  const api = 'http://localhost:8080/api/user';
  const credentials = { email: 'alex@example.com', password: 'sample' };
  const user = { id: 2, username: 'Alex' };
  let users: UserService;
  let store: MockStore;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([sessionInterceptor])),
        provideHttpClientTesting(),
        provideMockStore({ initialState: { user: { user: null } } }),
      ],
    });
    store = TestBed.inject(MockStore);
    spyOn(store, 'dispatch');
    users = TestBed.inject(UserService);
    http = TestBed.inject(HttpTestingController);
    spyOn(Storage.prototype, 'setItem');
    spyOn(Storage.prototype, 'removeItem');
  });

  afterEach(() => http.verify());

  for (const action of [
    {
      name: 'registerUser',
      path: '/create',
      send: () => users.registerUser({ ...credentials, username: 'Alex' }),
    },
    {
      name: 'authenticateUser',
      path: '/authenticate',
      send: () => users.authenticateUser(credentials),
    },
  ]) {
    describe(action.name, () => {
      it('loads the account after success', async () => {
        const fetch = spyOn(users, 'fetchUser');
        const result = action.send();
        const request = http.expectOne({
          method: 'POST',
          url: api + action.path,
        });
        expect(request.request.withCredentials).toBeTrue();
        request.flush({ payload: { userId: 2 } });
        await result;
        expect(fetch).toHaveBeenCalledOnceWith(2);
      });

      it('does not start a session on failure', async () => {
        const result = action.send();
        http
          .expectOne(api + action.path)
          .flush({}, { status: 401, statusText: 'Unauthorized' });
        await expectAsync(result).toBeRejected();
        expect(sessionStorage.setItem).not.toHaveBeenCalled();
      });
    });
  }

  describe('autoLogin', () => {
    it('uses the saved credentials', () => {
      spyOn(Storage.prototype, 'getItem').and.callFake((key) =>
        key === 'currentUserEmail' ? credentials.email : credentials.password
      );
      const login = spyOn(users, 'authenticateUser').and.resolveTo();
      users.autoLogin();
      expect(login).toHaveBeenCalledOnceWith(credentials);
    });

    it('clears invalid saved credentials and explains the failure', async () => {
      spyOn(Storage.prototype, 'getItem').and.returnValue('old');
      spyOn(users, 'authenticateUser').and.rejectWith({
        status: 401,
        error: { code: 'INVALID_CREDENTIALS', detail: 'Invalid login.' },
      });
      await users.autoLogin();
      expect(sessionStorage.removeItem).toHaveBeenCalledWith(
        'currentUserPassword'
      );
      expect(users.sessionError()).toBe('Invalid login.');
    });

    it('skips login without a saved session', () => {
      spyOn(Storage.prototype, 'getItem').and.returnValue(null);
      const login = spyOn(users, 'authenticateUser');
      users.autoLogin();
      expect(login).not.toHaveBeenCalled();
    });
  });

  describe('fetchUser', () => {
    it('stores the loaded profile', fakeAsync(() => {
      users.fetchUser(2);
      http.expectOne('http://localhost:8080/api/users/2').flush(user);
      flushMicrotasks();
      expect(store.dispatch).toHaveBeenCalledWith(
        UserActions.preserveUser({ user })
      );
    }));

    it('leaves the store untouched if loading fails', fakeAsync(() => {
      const result = users.fetchUser(2);
      expectAsync(result).toBeRejected();
      http
        .expectOne('http://localhost:8080/api/users/2')
        .flush({}, { status: 404, statusText: 'Missing' });
      flushMicrotasks();
      expect(store.dispatch).not.toHaveBeenCalled();
    }));
  });

  it('returns the profile when present and null for a guest', async () => {
    expect(await firstValueFrom(users.getUser$())).toBeNull();

    store.setState({ user: { user } });

    expect(await firstValueFrom(users.getUser$())).toEqual(user);
  });

  it('emits both sign-in and sign-out through the real user selector', () => {
    const states: boolean[] = [];
    const subscription = users
      .isLoggedIn$()
      .subscribe((value) => states.push(value));
    store.setState({ user: { user } });
    store.setState({ user: { user: null } });
    expect(states).toEqual([false, true, false]);
    subscription.unsubscribe();
  });

  it('clears an expired session and propagates the server problem', async () => {
    const request = firstValueFrom(
      TestBed.inject(HttpClient).post(
        '/api/jobs',
        {},
        { withCredentials: true }
      )
    );
    const problem = { code: 'SIGN_IN_REQUIRED', detail: 'Please sign in.' };
    http
      .expectOne('/api/jobs')
      .flush(problem, { status: 401, statusText: 'Unauthorized' });
    await expectAsync(request).toBeRejectedWith(
      jasmine.objectContaining({ error: problem })
    );
    expect(store.dispatch).toHaveBeenCalledWith(UserActions.clearUser());
    expect(sessionStorage.removeItem).toHaveBeenCalledWith(
      'currentUserPassword'
    );
  });

  describe('logout', () => {
    it('ends the server and local sessions', () => {
      users.logout();
      const request = http.expectOne({ method: 'POST', url: api + '/logout' });
      expect(request.request.withCredentials).toBeTrue();
      request.flush(null, { status: 204, statusText: 'No Content' });
      expect(store.dispatch).toHaveBeenCalledWith(UserActions.clearUser());
    });

    it('still clears the local user when the server is offline', () => {
      users.logout();
      http
        .expectOne(api + '/logout')
        .flush({}, { status: 500, statusText: 'Offline' });
      expect(users.sessionError()).toBe('main-page.error.logout');
      expect(store.dispatch).toHaveBeenCalledWith(UserActions.clearUser());
    });
  });
});
