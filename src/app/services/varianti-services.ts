import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { tap } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Color, ProductsVariantDTO, Size } from '../models/dto';
import { ProductsVariantReq } from '../models/dto-input';
import { AppSettings } from '../setting/config-model';
import { APP_SETTING } from '../setting/token';

@Service()
export class VariantiServices {
  varianti = signal<ProductsVariantDTO[]>([]);          // admin: tutte
  variantiProdotto = signal<ProductsVariantDTO[]>([]);  // dettaglio prodotto

  private readonly settings: AppSettings = inject(APP_SETTING);
  private readonly http = inject(HttpClient);
  private readonly snackBar = inject(MatSnackBar);

  getBaseUrl(): string {
    return this.settings.apiUrl + 'products-variants/';
  }

  // usata dall'admin (i GET sono pubblici, solo le scritture richiedono ADMIN)
  list() {
    this.http.get<ProductsVariantDTO[]>(this.getBaseUrl() + 'list')
      .subscribe({
        next: (r) => this.varianti.set(r),
        error: () => this.snackBar.open('Elenco varianti non disponibile', 'Chiudi', { duration: 3000 }),
      });
  }

  listByProduct(productId: number) {
    this.http.get<ProductsVariantDTO[]>(this.getBaseUrl() + 'list/product/' + productId)
      .subscribe({
        next: (r) => this.variantiProdotto.set(r),
        error: () => this.snackBar.open('Varianti non disponibili', 'Chiudi', { duration: 3000 }),
      });
  }

  getById(id: number) {
    const params = new HttpParams().set('id', id);
    return this.http.get<ProductsVariantDTO>(this.getBaseUrl() + 'getById', { params });
  }

  listBySize(size: Size) {
    const params = new HttpParams().set('size', size);
    return this.http.get<ProductsVariantDTO[]>(this.getBaseUrl() + 'list/size', { params });
  }

  listByColor(color: Color) {
    const params = new HttpParams().set('color', color);
    return this.http.get<ProductsVariantDTO[]>(this.getBaseUrl() + 'list/color', { params });
  }

  listByActive(active: boolean) {
    const params = new HttpParams().set('active', active);
    return this.http.get<ProductsVariantDTO[]>(this.getBaseUrl() + 'list/active', { params });
  }

  create(body: ProductsVariantReq) {
    return this.http.post(this.getBaseUrl() + 'create', body)
      .pipe(tap(() => this.list()));
  }

  update(body: ProductsVariantReq) {
    return this.http.patch(this.getBaseUrl() + 'update', body)
      .pipe(tap(() => this.list()));
  }

  delete(id: number) {
    return this.http.delete(this.getBaseUrl() + 'delete/' + id)
      .pipe(tap(() => this.list()));
  }
}
