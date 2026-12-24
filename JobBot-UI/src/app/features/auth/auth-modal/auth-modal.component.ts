import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { TranslateService, TranslateModule } from '@ngx-translate/core';

import { apiErrorMessage } from 'src/app/core/api/api-error';
import { UserService } from 'src/app/features/auth/data-access/user.service';
import { AvatarComponent } from 'src/app/shared/ui/avatar/avatar.component';
import { DropdownComponent } from 'src/app/shared/ui/forms/dropdown/dropdown.component';
import { InputComponent } from 'src/app/shared/ui/forms/input/input.component';
import { ModalComponent } from 'src/app/shared/ui/modal/modal.component';
import { PromptComponent } from 'src/app/shared/ui/prompt/prompt.component';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    AvatarComponent,
    DropdownComponent,
    InputComponent,
    ModalComponent,
    PromptComponent,
  ],
  selector: 'jb-auth-modal',
  templateUrl: './auth-modal.component.html',
  styleUrls: ['./auth-modal.component.css'],
  encapsulation: ViewEncapsulation.None,
})
export class AuthModalComponent implements OnInit {
  @ViewChild(ModalComponent) jbModal: ModalComponent;

  public readonly USERNAME = 'username';
  public readonly RE_ENTER_PASSWORD = 'reEnterPassword';
  public readonly WORK_ELIGIBLE = 'workEligible';
  public readonly CITIZEN = 'citizen';
  public readonly VISA_TYPE = 'visaType';
  public readonly ID_CARD_NUMBER = 'idCardNumber';
  public readonly EMAIL = 'email';
  public readonly PASSWORD = 'password';

  public authFormGroup: FormGroup;
  public authResponseError: string;
  pending = false;
  public isLogin: boolean = true;
  public isRoleScreen: boolean = false;

  constructor(
    private readonly translate: TranslateService,
    private readonly userService: UserService
  ) {}

  public ngOnInit(): void {
    this.initAuthForm();
  }

  public show(): void {
    this.jbModal.show();
  }

  public switchLoginRegister(): void {
    this.authResponseError = null;
    this.isLogin = !this.isLogin;
    if (this.isLogin) {
      this.initAuthForm();
    } else {
      this.authFormGroup.addControl(
        this.USERNAME,
        new FormControl('', [Validators.required])
      );
      this.authFormGroup.addControl(
        this.RE_ENTER_PASSWORD,
        new FormControl('', [Validators.required])
      );
    }
  }

  private initRoleForm(): void {
    this.authFormGroup.addControl(
      this.WORK_ELIGIBLE,
      new FormControl('', Validators.required)
    );
    this.authFormGroup.addControl(this.CITIZEN, new FormControl(''));
    this.authFormGroup.addControl(this.VISA_TYPE, new FormControl(''));
    this.authFormGroup.addControl(this.ID_CARD_NUMBER, new FormControl(''));
  }

  public editCredentials(): void {
    this.isRoleScreen = false;
    for (const field of [
      this.WORK_ELIGIBLE,
      this.CITIZEN,
      this.VISA_TYPE,
      this.ID_CARD_NUMBER,
    ]) {
      this.authFormGroup.removeControl(field);
    }
    this.authFormGroup.addControl(
      this.RE_ENTER_PASSWORD,
      new FormControl('', Validators.required)
    );
  }

  private closeAuthModal(): void {
    this.jbModal.close();
  }

  public initAuthForm(): void {
    this.isLogin = true;
    this.isRoleScreen = false;
    this.authResponseError = null;
    this.authFormGroup = new FormGroup({
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required]),
    });
  }

  public skipRoleScreenAndSubmit(): void {
    if (!this.isRoleScreen || this.pending) return;

    this.handleUserRegister(true);
  }

  public onSubmit(): void {
    if (this.pending) return;
    if (!this.authFormGroup.valid) {
      return this.handleInvalidForm();
    }

    if (this.isLogin) {
      return this.handleUserLogin();
    }

    if (this.isRoleScreen) {
      return this.handleUserRegister();
    }

    if (!this.checkPasswordMatch()) {
      return;
    }
    this.isRoleScreen = true;
    this.initRoleForm();
  }

  private checkPasswordMatch(): boolean {
    this.authResponseError = null;
    const passwordControl: AbstractControl = this.authFormGroup.get(
      this.PASSWORD
    );
    const reEnterPasswordControl: AbstractControl = this.authFormGroup.get(
      this.RE_ENTER_PASSWORD
    );
    const result: boolean =
      passwordControl.value == reEnterPasswordControl.value;
    if (!result) {
      this.authResponseError = this.translate.instant(
        'auth-modal.form.placeholder.reEnterPassword.mismatch'
      );
      return result;
    }
    this.authFormGroup.removeControl(this.RE_ENTER_PASSWORD);
    return result;
  }

  private handleInvalidForm(): void {
    this.authFormGroup.markAllAsTouched();
    this.authResponseError = this.translate.instant('auth-modal.error.fields');
  }

  private handleUserRegister(skip = false): void {
    const {
      username,
      email,
      password,
      workEligible,
      citizen,
      visaType,
      idCardNumber,
    } = this.authFormGroup.value;
    const eligible = !skip && workEligible === 'Yes';
    if (
      eligible &&
      (!citizen || !idCardNumber?.trim() || (citizen === 'No' && !visaType))
    ) {
      return this.handleInvalidForm();
    }
    this.submitAuth(
      this.userService.registerUser({
        username,
        email,
        password,
        workEligible: eligible,
        citizen: eligible && citizen === 'Yes',
        ...(eligible && { idCardNumber: idCardNumber.trim() }),
        ...(eligible && citizen === 'No' && { visaType }),
      }),
      'register'
    );
  }

  private handleUserLogin(): void {
    this.submitAuth(
      this.userService.authenticateUser(this.authFormGroup.value),
      'login'
    );
  }

  private async submitAuth(
    request: Promise<void>,
    action: 'login' | 'register'
  ): Promise<void> {
    this.pending = true;
    this.authResponseError = null;
    try {
      await request;
      this.closeAuthModal();
    } catch (error) {
      const problem = error?.error;
      if (
        action === 'register' &&
        (problem?.code === 'EMAIL_TAKEN' ||
          Object.keys(problem?.errors ?? {}).some((path) =>
            ['email', 'username', 'password'].includes(path.split('.').pop())
          ))
      ) {
        this.editCredentials();
      }
      this.authResponseError = apiErrorMessage(
        error,
        this.translate.instant('auth-modal.error.' + action)
      );
    } finally {
      this.pending = false;
    }
  }
}
