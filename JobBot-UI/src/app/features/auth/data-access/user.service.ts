import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { firstValueFrom, map, Observable } from 'rxjs';

import { apiErrorMessage } from 'src/app/core/api/api-error';
import { UserActions } from 'src/app/features/auth/store/user.action';
import { UserSelectors } from 'src/app/features/auth/store/user.selectors';
import User, {
  Credentials,
  Registration,
  SessionResponse,
} from 'src/models/user.model';

import { UserApiService } from './user-api.service';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  readonly sessionError = signal('');

  constructor(
    private readonly http: HttpClient,
    private readonly store: Store,
    private readonly userApi: UserApiService
  ) {}

  registerUser(request: Registration): Promise<void> {
    return this.startSession(this.userApi.getCreateUserURL(), request);
  }

  authenticateUser(request: Credentials): Promise<void> {
    return this.startSession(this.userApi.getAuthenticateUserURL(), request);
  }

  private async startSession(url: string, request: Credentials): Promise<void> {
    const response = await firstValueFrom(
      this.http.post<SessionResponse>(url, request, { withCredentials: true })
    );
    await this.fetchUser(response.payload.userId);
    this.sessionError.set('');
    this.saveSession(request.email, request.password);
  }

  // TODO: Dev function, to be removed in PROD
  private saveSession(email: string, password: string): void {
    sessionStorage.setItem('currentUserEmail', email);
    sessionStorage.setItem('currentUserPassword', password);
  }

  clearSession(): void {
    sessionStorage.removeItem('currentUserEmail');
    sessionStorage.removeItem('currentUserPassword');
    this.store.dispatch(UserActions.clearUser());
  }

  // TODO: Dev function, to be removed in PROD
  public async autoLogin(): Promise<void> {
    const email = sessionStorage.getItem('currentUserEmail');
    const password = sessionStorage.getItem('currentUserPassword');
    if (!email || !password) return;
    try {
      await this.authenticateUser({ email, password });
    } catch (error) {
      if (error?.status === 401) this.clearSession();
      this.sessionError.set(apiErrorMessage(error, 'main-page.error.restore'));
    }
  }

  async fetchUser(userId: number): Promise<void> {
    const user = await firstValueFrom(
      this.http.get<User>(this.userApi.getGetUserURL(userId))
    );
    this.store.dispatch(UserActions.preserveUser({ user }));
  }

  public isLoggedIn$(): Observable<boolean> {
    return this.getUser$().pipe(map((user) => !!user));
  }

  public logout(): void {
    this.http
      .post<void>(this.userApi.getLogoutURL(), null, { withCredentials: true })
      .subscribe({
        error: (error) =>
          this.sessionError.set(
            apiErrorMessage(error, 'main-page.error.logout')
          ),
      });
    this.clearSession();
  }

  public getUser$(): Observable<User | null> {
    return this.store.select(UserSelectors.user);
  }
}
