import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs';
import { AuthServices } from '../auth/auth-services';
import { UsersDTO } from '../models/dto';
import { UsersReq } from '../models/dto-input';
import { AppSettings } from '../setting/config-model';
import { APP_SETTING } from '../setting/token';

@Service()
export class UtenteServices {
  accounts = signal<UsersDTO[]>([]);

  private readonly settings: AppSettings = inject(APP_SETTING);
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthServices);
  private readonly snackBar = inject(MatSnackBar);

  getBaseUrl(): string {
    return this.settings.apiUrl + 'users/';
  }

  // solo ADMIN
  list() {
    this.http.get<UsersDTO[]>(this.getBaseUrl() + 'list')
      .subscribe({
        next: (r) => this.accounts.set(r),
        // senza avviso, la tabella vuota sembrerebbe un elenco senza utenti
        error: () => this.snackBar.open('Elenco utenti non disponibile', 'Chiudi', { duration: 3000 }),
      });
  }

  create(body: UsersReq) {
    return this.http.post(this.getBaseUrl() + 'create', body)
      .pipe(tap(() => {
        // chi si registra non è ADMIN: per lui la lista risponderebbe 401
        if (this.auth.grant().isAdmin) this.list();
      }));
  }

  // updateAdmin e updateProfile chiamano lo stesso endpoint: il backend vuole tutti i campi, tranne la password
  updateAdmin(body: UsersReq) {
    return this.http.patch(this.getBaseUrl() + 'update', body)
      .pipe(tap(() => this.list()));
  }

  updateProfile(body: UsersReq) {
    return this.http.patch(this.getBaseUrl() + 'update', body);
  }

  delete(id: number) {
    return this.http.delete(this.getBaseUrl() + 'delete/' + id)
      .pipe(tap(() => this.list()));
  }

  getById(id: number) {
    const params = new HttpParams().set('id', id);
    return this.http.get<UsersDTO>(this.getBaseUrl() + 'getById', { params });
  }
}
