import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { tap } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ReviewsDTO } from '../models/dto';
import { ReviewsReq } from '../models/dto-input';
import { AppSettings } from '../setting/config-model';
import { APP_SETTING } from '../setting/token';

@Service()
export class RecensioniServices {
  recensioni = signal<ReviewsDTO[]>([]);                // tutte
  recensioniProdotto = signal<ReviewsDTO[]>([]);        // dettaglio prodotto

  private readonly settings: AppSettings = inject(APP_SETTING);
  private readonly http = inject(HttpClient);
  private readonly snackBar = inject(MatSnackBar);

  getBaseUrl(): string {
    return this.settings.apiUrl + 'reviews/';
  }

  list() {
    this.http.get<ReviewsDTO[]>(this.getBaseUrl() + 'list')
      .subscribe({
        next: (r) => this.recensioni.set(r),
        error: () => this.snackBar.open('Recensioni non disponibili', 'Chiudi', { duration: 3000 }),
      });
  }

  listByProduct(productId: number) {
    this.http.get<ReviewsDTO[]>(this.getBaseUrl() + 'list/product/' + productId)
      .subscribe({
        next: (r) => this.recensioniProdotto.set(r),
        error: () => this.snackBar.open('Recensioni non disponibili', 'Chiudi', { duration: 3000 }),
      });
  }

  listByUser(userId: number) {
    return this.http.get<ReviewsDTO[]>(this.getBaseUrl() + 'list/user/' + userId);
  }

  averageRating(productId: number) {
    return this.http.get<number>(this.getBaseUrl() + 'average/' + productId);
  }

  getById(id: number) {
    const params = new HttpParams().set('id', id);
    return this.http.get<ReviewsDTO>(this.getBaseUrl() + 'getById', { params });
  }

  create(body: ReviewsReq) {
    return this.http.post(this.getBaseUrl() + 'create', body)
      .pipe(tap(() => {
        this.list();
        this.listByProduct(body.productId);
      }));
  }

  update(body: ReviewsReq) {
    return this.http.patch(this.getBaseUrl() + 'update', body)
      .pipe(tap(() => this.list()));
  }

  delete(id: number) {
    return this.http.delete(this.getBaseUrl() + 'delete/' + id)
      .pipe(tap(() => this.list()));
  }
}
