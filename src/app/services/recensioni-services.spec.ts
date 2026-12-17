import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { APP_SETTING } from '../setting/token';
import { RecensioniServices } from './recensioni-services';

describe('RecensioniServices', () => {
  const base = 'http://localhost:9090/rest/reviews/';
  let service: RecensioniServices;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        RecensioniServices,
        { provide: APP_SETTING, useValue: { apiUrl: 'http://localhost:9090/rest/' } },
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(RecensioniServices);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('carica tutte le recensioni', () => {
    service.list();

    const req = http.expectOne(base + 'list');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, rating: 5, comment: 'Ottimo', reviewDate: '2026-12-17T10:00:00',
      userId: 1, username: 'menny', productId: 3 }]);

    expect(service.recensioni().length).toBe(1);
  });

  it('carica le recensioni di un prodotto', () => {
    service.listByProduct(3);

    const req = http.expectOne(base + 'list/product/3');
    expect(req.request.method).toBe('GET');
    req.flush([]);

    expect(service.recensioniProdotto()).toEqual([]);
  });

  it('carica le recensioni di un utente', () => {
    service.listByUser(2).subscribe();

    const req = http.expectOne(base + 'list/user/2');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('legge il voto medio', () => {
    service.averageRating(3).subscribe(media => expect(media).toBe(4.5));

    const req = http.expectOne(base + 'average/3');
    expect(req.request.method).toBe('GET');
    req.flush(4.5);
  });

  it('cerca per id con il parametro id', () => {
    service.getById(1).subscribe();

    const req = http.expectOne(r => r.url === base + 'getById');
    expect(req.request.params.get('id')).toBe('1');
    req.flush({ id: 1, rating: 5, comment: 'Ottimo', reviewDate: '2026-12-17T10:00:00',
      userId: 1, username: 'menny', productId: 3 });
  });

  it('crea una recensione e ricarica lista globale e lista del prodotto', () => {
    service.create({ productId: 3, rating: 5, comment: 'Ottimo' }).subscribe();

    const post = http.expectOne(base + 'create');
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual({ productId: 3, rating: 5, comment: 'Ottimo' });
    post.flush({ msg: 'ok' });

    http.expectOne(base + 'list').flush([]);
    http.expectOne(base + 'list/product/3').flush([]);
  });

  it('modifica una recensione e ricarica la lista', () => {
    service.update({ id: 1, productId: 3, rating: 4, comment: 'Buono' }).subscribe();

    const patch = http.expectOne(base + 'update');
    expect(patch.request.method).toBe('PATCH');
    expect(patch.request.body).toEqual({ id: 1, productId: 3, rating: 4, comment: 'Buono' });
    patch.flush({ msg: 'ok' });

    http.expectOne(base + 'list').flush([]);
  });

  it('cancella una recensione e ricarica la lista', () => {
    service.delete(1).subscribe();

    const del = http.expectOne(base + 'delete/1');
    expect(del.request.method).toBe('DELETE');
    del.flush({ msg: 'ok' });

    http.expectOne(base + 'list').flush([]);
  });
});
