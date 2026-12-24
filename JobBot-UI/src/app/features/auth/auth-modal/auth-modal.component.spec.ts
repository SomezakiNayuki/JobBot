import { fakeAsync, flushMicrotasks, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';

import { UserService } from 'src/app/features/auth/data-access/user.service';

import { AuthModalComponent } from './auth-modal.component';

describe('AuthModalComponent', () => {
  const credentials = { email: 'demo@example.com', password: 'sample' };
  let modal: AuthModalComponent;
  let users: jasmine.SpyObj<UserService>;
  let close: jasmine.Spy;

  beforeEach(() => {
    users = jasmine.createSpyObj('UserService', [
      'authenticateUser',
      'registerUser',
    ]);
    TestBed.configureTestingModule({
      imports: [AuthModalComponent, TranslateModule.forRoot()],
      providers: [{ provide: UserService, useValue: users }],
    });
    const fixture = TestBed.createComponent(AuthModalComponent);
    fixture.detectChanges();
    modal = fixture.componentInstance;
    close = spyOn(modal.jbModal, 'close');
  });

  it('opens on the login form', () => {
    modal.show();
    expect(modal.jbModal.display).toBeTrue();
    expect(modal.isLogin).toBeTrue();
  });

  it('clears stale errors and credentials when resetting the form', () => {
    modal.authResponseError = 'Try again';
    modal.authFormGroup.setValue(credentials);

    modal.initAuthForm();

    expect(modal.authResponseError).toBeNull();
    expect(modal.authFormGroup.value).toEqual({ email: '', password: '' });
  });

  it('removes registration fields on return to login', () => {
    modal.switchLoginRegister();
    expect(modal.authFormGroup.contains('username')).toBeTrue();
    modal.switchLoginRegister();
    expect(modal.authFormGroup.contains('username')).toBeFalse();
  });

  describe('login', () => {
    it('closes after successful authentication', fakeAsync(() => {
      users.authenticateUser.and.resolveTo();
      modal.authFormGroup.setValue(credentials);
      modal.onSubmit();
      flushMicrotasks();
      expect(users.authenticateUser).toHaveBeenCalledOnceWith(credentials);
      expect(close).toHaveBeenCalledTimes(1);
    }));

    it('shows the server message when authentication fails', fakeAsync(() => {
      users.authenticateUser.and.rejectWith({
        error: { code: 'INVALID_CREDENTIALS', detail: 'Invalid login' },
      });
      modal.authFormGroup.setValue(credentials);

      modal.onSubmit();
      flushMicrotasks();

      expect(modal.authResponseError).toBe('Invalid login');
      expect(close).not.toHaveBeenCalled();
    }));

    it('marks empty fields without contacting the server', () => {
      modal.onSubmit();
      expect(modal.authFormGroup.get('email').touched).toBeTrue();
      expect(modal.authResponseError).toBe('auth-modal.error.fields');
      expect(users.authenticateUser).not.toHaveBeenCalled();
    });
  });

  describe('registration', () => {
    beforeEach(() => {
      modal.switchLoginRegister();
      modal.authFormGroup.setValue({
        ...credentials,
        username: 'Alex',
        reEnterPassword: credentials.password,
      });
    });

    it('shows the required fields message for a missing username', () => {
      modal.authFormGroup.get('username').setValue('');
      modal.onSubmit();
      expect(modal.authResponseError).toBe('auth-modal.error.fields');
      expect(users.registerUser).not.toHaveBeenCalled();
    });

    it('keeps mismatched passwords on the registration screen', () => {
      modal.authFormGroup.get('reEnterPassword').setValue('different');
      modal.onSubmit();
      expect(modal.isRoleScreen).toBeFalse();
      expect(modal.authResponseError).toContain('mismatch');
    });

    it('blocks submission until role details are supplied or skipped', () => {
      modal.onSubmit();
      expect(modal.isRoleScreen).toBeTrue();

      modal.onSubmit();

      expect(users.registerUser).not.toHaveBeenCalled();
    });

    it('cannot skip the initial registration step', () => {
      modal.skipRoleScreenAndSubmit();

      expect(users.registerUser).not.toHaveBeenCalled();
    });

    it('submits the supplied role details on a normal registration', fakeAsync(() => {
      users.registerUser.and.resolveTo();
      modal.onSubmit();
      const details = {
        workEligible: 'Yes',
        citizen: 'Yes',
        idCardNumber: '1234',
      };
      modal.authFormGroup.patchValue(details);

      modal.onSubmit();
      flushMicrotasks();

      expect(users.registerUser).toHaveBeenCalledOnceWith({
        ...credentials,
        username: 'Alex',
        workEligible: true,
        citizen: true,
        idCardNumber: '1234',
      });
      expect(close).toHaveBeenCalledTimes(1);
    }));

    it('sends the selected visa only for a non-citizen', fakeAsync(() => {
      users.registerUser.and.resolveTo();
      modal.onSubmit();
      modal.authFormGroup.patchValue({
        workEligible: 'Yes',
        citizen: 'No',
        idCardNumber: 'example',
        visaType: '186',
      });
      modal.onSubmit();
      flushMicrotasks();
      expect(users.registerUser).toHaveBeenCalledOnceWith({
        ...credentials,
        username: 'Alex',
        workEligible: true,
        citizen: false,
        idCardNumber: 'example',
        visaType: '186',
      });
    }));

    it('submits without the repeated password when role details are skipped', fakeAsync(() => {
      users.registerUser.and.resolveTo();
      modal.onSubmit();

      modal.skipRoleScreenAndSubmit();
      flushMicrotasks();

      const request = users.registerUser.calls.first().args[0];
      expect(request.username).toBe('Alex');
      expect(request).toEqual({
        ...credentials,
        username: 'Alex',
        workEligible: false,
        citizen: false,
      });
      expect(close).toHaveBeenCalledTimes(1);
    }));

    describe('after a failed registration with skipped role details', () => {
      beforeEach(fakeAsync(() => {
        users.registerUser.and.rejectWith({
          error: { code: 'EMAIL_TAKEN', detail: 'Email already taken' },
        });
        modal.onSubmit();
        modal.skipRoleScreenAndSubmit();
        flushMicrotasks();
      }));

      it('keeps registration open and shows the server error', () => {
        expect(modal.authResponseError).toBe('Email already taken');
        expect(close).not.toHaveBeenCalled();
      });

      it('returns to the editable account details and checks the password again', () => {
        modal.onSubmit();

        expect(modal.isRoleScreen).toBeFalse();
        expect(modal.authFormGroup.get('reEnterPassword').touched).toBeTrue();
        expect(users.registerUser).toHaveBeenCalledTimes(1);
      });

      it('blocks empty credentials after switching back to login', () => {
        users.authenticateUser.and.resolveTo();
        modal.switchLoginRegister();
        modal.onSubmit();

        expect(modal.authFormGroup.get('email').touched).toBeTrue();
        expect(users.authenticateUser).not.toHaveBeenCalled();
      });
    });
  });
});
