import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { AuthModalComponent } from 'src/app/features/auth/auth-modal/auth-modal.component';
import { UserService } from 'src/app/features/auth/data-access/user.service';
import { JobEditorDialogComponent } from 'src/app/features/jobs/dialogs/job-editor-dialog/job-editor-dialog.component';
import { PromptComponent } from 'src/app/shared/ui/prompt/prompt.component';
import { AvatarComponent } from 'src/app/shared/ui/avatar/avatar.component';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    RouterModule,
    AuthModalComponent,
    JobEditorDialogComponent,
    AvatarComponent,
    PromptComponent,
  ],
  selector: 'jb-main-page',
  templateUrl: './main-page.component.html',
  styleUrls: ['./main-page.component.css'],
})
export class MainPageComponent implements OnInit {
  readonly sessionError = this.userService.sessionError;
  readonly user = toSignal(this.userService.getUser$());
  isSideBarEnabled = false;

  constructor(private readonly userService: UserService) {}

  ngOnInit(): void {
    this.userService.autoLogin();
  }

  logout(): void {
    this.isSideBarEnabled = false;
    this.userService.logout();
  }
}
