import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { tap } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProductsDTO } from '../models/dto';
import { ProductsReq } from '../models/dto-input';
import { AppSettings } from '../setting/config-model';
import { APP_SETTING } from '../setting/token';

@Service()
export class ProdottiServices {
  catalogo = signal<ProductsDTO[]>([]);   // home: solo i prodotti attivi
  prodotti = signal<ProductsDTO[]>([]);   // admin: tutti

  private readonly settings: AppSettings = inject(APP_SETTING);
  private readonly http = inject(HttpClient);
  private readonly snackBar = inject(MatSnackBar);

  getBaseUrl(): string {
    return this.settings.apiUrl + 'products/';
  }

   // restituisce la risposta: la home la usa per mostrare l'errore
  listActive() {
    return this.http.get<ProductsDTO[]>(this.getBaseUrl() + 'list/active/true')
      .pipe(tap((r) => this.catalogo.set(r)));
  }

  list() {
    this.http.get<ProductsDTO[]>(this.getBaseUrl() + 'list')
      .subscribe({
        next: (r) => this.prodotti.set(r),
        error: () => this.snackBar.open('Elenco prodotti non disponibile', 'Chiudi', { duration: 3000 }),
      });
  }

  getById(id: number) {
    const params = new HttpParams().set('id', id);
    return this.http.get<ProductsDTO>(this.getBaseUrl() + 'getById', { params });
  }

  create(body: ProductsReq) {
    return this.http.post(this.getBaseUrl() + 'create', body)
      .pipe(tap(() => this.list()));
  }

  update(body: ProductsReq) {
    return this.http.patch(this.getBaseUrl() + 'update', body)
      .pipe(tap(() => this.list()));
  }

  delete(id: number) {
    return this.http.delete(this.getBaseUrl() + 'delete/' + id)
      .pipe(tap(() => this.list()));
  }
  
}

