import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';

import { UserService } from './user.service';

export const sessionInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.withCredentials) return next(request);

  const users = inject(UserService);
  return next(request).pipe(
    tap({
      error: (error) => {
        if (error.status === 401 && error.error?.code === 'SIGN_IN_REQUIRED') {
          users.clearSession();
        }
      },
    })
  );
};
