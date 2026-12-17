import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Login } from '../dialogs/login/login';
import { UtilitiesServices } from '../services/utilities-services';
import { AuthServices } from './auth-services';

export const autentificateGuard: CanActivateFn = (route, state) => {
  const authServices = inject(AuthServices);
  const router = inject(Router);
  const util = inject(UtilitiesServices);

  if (authServices.grant().isLogged) {
    return true;
  }
  util.openDialog(Login, {}, { width: '500px' });

  return router.createUrlTree(['/']);   // torna alla home
};
