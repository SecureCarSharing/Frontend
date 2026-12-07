import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { UserRole } from './auth.models';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.loggedIn() ? true : router.createUrlTree(['/login']);
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return !auth.loggedIn() ? true : router.createUrlTree(['/']);
};

export function roleGuard(allowed: readonly UserRole[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.loggedIn()) {
      return router.createUrlTree(['/login']);
    }
    if (auth.user() !== null) {
      return auth.hasAnyRole(allowed) ? true : router.createUrlTree(['/']);
    }
    return auth.loadProfile().pipe(
      map(() => (auth.hasAnyRole(allowed) ? true : router.createUrlTree(['/']))),
      catchError(() => of(router.createUrlTree(['/login']))),
    );
  };
}
