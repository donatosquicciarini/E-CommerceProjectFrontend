import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { OrdersDTO, OrderStatus, ResponseDTO } from '../models/dto';
import { OrdersReq } from '../models/dto-input';
import { AppSettings } from '../setting/config-model';
import { APP_SETTING } from '../setting/token';

@Service()
export class OrdiniServices {
  mieiOrdini = signal<OrdersDTO[]>([]);   // cliente: i propri ordini
  ordini = signal<OrdersDTO[]>([]);       // admin: tutti (o filtrati per stato)

  private readonly settings: AppSettings = inject(APP_SETTING);
  private readonly http = inject(HttpClient);

  getBaseUrl(): string {
    return this.settings.apiUrl + 'orders/';
  }

  // ---- cliente ----

  // checkout: il backend prende le righe dal carrello e lo svuota
  createFromCart(shippingAddress: string): Observable<ResponseDTO> {
    const body: OrdersReq = { shippingAddress };
    return this.http.post<ResponseDTO>(this.getBaseUrl() + 'createFromCart', body);
  }

  // dal più recente: gli id crescono nel tempo
  myOrders(): Observable<OrdersDTO[]> {
    return this.http.get<OrdersDTO[]>(this.getBaseUrl() + 'myOrders').pipe(
      map(r => [...r].sort((a, b) => b.id - a.id)),
      tap(r => this.mieiOrdini.set(r))
    );
  }

  // il cliente vede solo i propri ordini, l'admin tutti (controllo nel backend)
  getById(id: number): Observable<OrdersDTO> {
    const params = new HttpParams().set('id', id);
    return this.http.get<OrdersDTO>(this.getBaseUrl() + 'getById', { params });
  }

  // pagamento simulato: PENDING_PAYMENT -> PAID
  pay(id: number): Observable<ResponseDTO> {
    return this.http.patch<ResponseDTO>(this.getBaseUrl() + 'pay/' + id, {});
  }

  // annullamento: lo stock torna in magazzino
  cancel(id: number): Observable<ResponseDTO> {
    return this.http.patch<ResponseDTO>(this.getBaseUrl() + 'cancel/' + id, {});
  }

  // ---- admin ----

  list() {
    this.http.get<OrdersDTO[]>(this.getBaseUrl() + 'list')
      .subscribe({
        next: (r) => this.ordini.set([...r].sort((a, b) => b.id - a.id)),
      });
  }

  listByStatus(status: OrderStatus) {
    const params = new HttpParams().set('status', status);
    this.http.get<OrdersDTO[]>(this.getBaseUrl() + 'listByStatus', { params })
      .subscribe({
        next: (r) => this.ordini.set([...r].sort((a, b) => b.id - a.id)),
      });
  }

  // id e status vanno nell'URL (@RequestParam), il body è vuoto
  changeStatus(id: number, status: OrderStatus): Observable<ResponseDTO> {
    const params = new HttpParams().set('id', id).set('status', status);
    return this.http.patch<ResponseDTO>(this.getBaseUrl() + 'changeStatus', null, { params });
  }
}