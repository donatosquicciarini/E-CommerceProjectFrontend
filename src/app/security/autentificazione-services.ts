import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { catchError, finalize, map, Observable, of, shareReplay, switchMap, tap, throwError } from 'rxjs';
import { AuthServices } from '../auth/auth-services';
import { LoginDTO, MeDTO } from '../models/dto';
import { LoginReq } from '../models/dto-input';
import { APP_SETTING } from '../setting/token';

@Service()
export class AutentificazioneServices {
  private readonly settings = inject(APP_SETTING);
  private readonly http = inject(HttpClient);
  private readonly authServices = inject(AuthServices);

  // refresh in corso: evita più chiamate contemporanee
  private refreshRequest$: Observable<LoginDTO> | null = null;

  getBaseUrl(): string {
    return this.settings.apiUrl + 'utente/public/';
  }

  login(body: LoginReq): Observable<MeDTO> {
    return this.http.post<LoginDTO>(this.getBaseUrl() + 'login', body,{ withCredentials: true }).pipe(
      tap(resp => this.authServices.setToken(resp.accessToken)),
      switchMap(() => this.me())
    );
  }

  me(): Observable<MeDTO> {
    return this.http.get<MeDTO>(this.settings.apiUrl + 'users/me').pipe(
      tap(user => this.authServices.setAutentificated(user))
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(this.getBaseUrl() + 'logout', {},{ withCredentials: true }).pipe(
      finalize(() => this.authServices.resetAll())
    );
  }

  refreshToken(): Observable<LoginDTO> {
    if (this.refreshRequest$) {
      return this.refreshRequest$;
    }

    this.refreshRequest$ = this.http.post<LoginDTO>(this.getBaseUrl() + 'refresh', {},{ withCredentials: true }).pipe(
      tap(resp => this.authServices.setToken(resp.accessToken)),
      catchError(error => {
        this.authServices.resetAll();
        return throwError(() => error);
      }),
      finalize(() => (this.refreshRequest$ = null)),
      shareReplay({ bufferSize: 1, refCount: false })
    );

    return this.refreshRequest$;
  }

  // all'avvio: se il cookie è ancora valido, l'utente resta loggato
  restoreSession(): Observable<boolean> {
    return this.refreshToken().pipe(
      switchMap(() => this.me()),
                  tap(user => {
                this.authServices.setAutentificated(user);
            }),
      map(() => true),
      catchError(() => {
        this.authServices.resetAll();
        return of(false);
      })
    );
  }
}