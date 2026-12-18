import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { tap } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthServices } from '../auth/auth-services';
import { CartsDTO } from '../models/dto';
import { CartItemReq } from '../models/dto-input';
import { AppSettings } from '../setting/config-model';
import { APP_SETTING } from '../setting/token';

@Service()
export class CarrelloServices {
  carrello = signal<CartsDTO | null>(null);

  private readonly settings: AppSettings = inject(APP_SETTING);
  private readonly http = inject(HttpClient);
  private readonly snackBar = inject(MatSnackBar);
  private readonly auth = inject(AuthServices);

  getBaseUrl(): string {
    return this.settings.apiUrl + 'cart/';
  }

  getCart() {
    this.http.get<CartsDTO>(this.getBaseUrl() + 'getCart')
      .subscribe({
        next: (r) => {
          this.carrello.set(r);
          this.auth.setCartSize(r.items.length);
        },
        error: () => this.snackBar.open('Carrello non disponibile', 'Chiudi', { duration: 3000 }),
      });
  }

  addItem(body: CartItemReq) {
    return this.http.post(this.getBaseUrl() + 'addItem', body)
      .pipe(tap(() => this.getCart()));
  }

  updateItem(body: CartItemReq) {
    return this.http.patch(this.getBaseUrl() + 'updateItem', body)
      .pipe(tap(() => this.getCart()));
  }

  deleteItem(id: number) {
    return this.http.delete(this.getBaseUrl() + 'deleteItem/' + id)
      .pipe(tap(() => this.getCart()));
  }
}
