import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthServices } from './auth-services';


export const autentificateGuard: CanActivateFn = (route, state) => {
  const authServices = inject(AuthServices);
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);
  // const util = inject(UtilitiesServices);

  if (authServices.grant().isLogged) {
    return true;
  }
  // util.openDialog(Login, {}, { width: '500px' });

  return router.createUrlTree(['/']);   // torna alla home
};
