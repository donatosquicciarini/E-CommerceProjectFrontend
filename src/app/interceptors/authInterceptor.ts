import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AutentificazioneServices } from '../security/autentificazione-services';
import { AuthServices } from '../auth/auth-services';
import { APP_SETTING } from '../setting/token';
import { AppSettings } from '../setting/config-model';
import { catchError, switchMap, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const settings: AppSettings = inject(APP_SETTING);

  /*
   * L'interceptor passa su tutte le richieste HTTP, anche verso altri siti.
   * Token e cookie devono arrivare solo al nostro backend (apiUrl):
   * chi riceve il token può agire come l'utente finché non scade.
   * Le richieste verso altri indirizzi proseguono quindi senza modifiche.
   */
  if (!req.url.startsWith(settings.apiUrl)) {
    return next(req);
  }

  const autentificationServices = inject(AutentificazioneServices);
  const authService = inject(AuthServices);
  const token = authService.grant().token;

  const publicUrls = [
    '/rest/utente/public/login',
    '/rest/utente/public/refresh',
    '/public/',
    '/images/'
  ];

  const isPublic = publicUrls.some(url => req.url.includes(url));

  let requestToSend = req.clone({
    withCredentials: true
  });

  if (token && !isPublic) {
    requestToSend = requestToSend.clone({
      setHeaders: {
        Authorization: 'Bearer ' + token
      }
    });
  }

  return next(requestToSend).pipe(
    catchError((error: HttpErrorResponse) => {
      /*
       * Il refresh viene eseguito solo quando:
       * - la risposta è 401;
       * - la richiesta non è pubblica (login, refresh, logout, immagini).
       */
      if (error.status !== 401 || isPublic) {
        return throwError(() => error);
      }
      return autentificationServices.refreshToken().pipe(
        switchMap(response => {
          authService.setToken(response.accessToken); // salva il nuovo token
          const repeatedRequest = req.clone({         // ripete la richiesta con il nuovo token
            withCredentials: true,
            setHeaders: {
              Authorization: 'Bearer ' + response.accessToken
            }
          });
          return next(repeatedRequest);
        })
        // se il refresh fallisce, refreshToken() scollega già l'utente:
        // qui non serve un altro catchError, che lo scollegherebbe anche
        // per un errore qualsiasi della richiesta ripetuta (es. 400)
      );
    })
  );
};
