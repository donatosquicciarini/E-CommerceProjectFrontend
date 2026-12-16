import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthServices } from './auth-services';

export const adminGuard: CanActivateFn = (route, state) => {
  const authServices = inject(AuthServices);
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);

  if (authServices.grant().isAdmin) {
    return true;
  }

  // se non è loggato il messaggio lo mostra già autentificateGuard
  if (authServices.grant().isLogged) {
    snackBar.open('Non sei autorizzato', 'Chiudi', { duration: 3000 });
  }

  return router.createUrlTree(['/']);   // torna alla home
};
