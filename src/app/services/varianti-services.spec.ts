import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { APP_SETTING } from '../setting/token';
import { VariantiServices } from './varianti-services';

describe('VariantiServices', () => {
  const base = 'http://localhost:9090/rest/products-variants/';
  let service: VariantiServices;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        VariantiServices,
        { provide: APP_SETTING, useValue: { apiUrl: 'http://localhost:9090/rest/' } },
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(VariantiServices);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('carica tutte le varianti', () => {
    service.list();

    const req = http.expectOne(base + 'list');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, productId: 2, size: 'M', color: 'NERO', stockQuantity: 3, active: true }]);

    expect(service.varianti().length).toBe(1);
    expect(service.varianti()[0].size).toBe('M');
  });

  it('carica le varianti di un prodotto', () => {
    service.listByProduct(7);

    const req = http.expectOne(base + 'list/product/7');
    expect(req.request.method).toBe('GET');
    req.flush([]);

    expect(service.variantiProdotto()).toEqual([]);
  });

  it('passa la taglia come parametro di ricerca', () => {
    service.listBySize('L').subscribe();

    const req = http.expectOne(r => r.url === base + 'list/size');
    expect(req.request.params.get('size')).toBe('L');
    req.flush([]);
  });

  it('passa il colore come parametro di ricerca', () => {
    service.listByColor('NERO').subscribe();

    const req = http.expectOne(r => r.url === base + 'list/color');
    expect(req.request.params.get('color')).toBe('NERO');
    req.flush([]);
  });

  it('passa lo stato come parametro di ricerca', () => {
    service.listByActive(true).subscribe();

    const req = http.expectOne(r => r.url === base + 'list/active');
    expect(req.request.params.get('active')).toBe('true');
    req.flush([]);
  });

  it('cerca per id con il parametro id', () => {
    service.getById(4).subscribe();

    const req = http.expectOne(r => r.url === base + 'getById');
    expect(req.request.params.get('id')).toBe('4');
    req.flush({ id: 4, productId: 2, size: 'S', color: 'BLU', stockQuantity: 1, active: true });
  });

  it('crea una variante e ricarica la lista', () => {
    service.create({ productId: 2, size: 'M', color: 'NERO', stockQuantity: 5 }).subscribe();

    const post = http.expectOne(base + 'create');
    expect(post.request.method).toBe('POST');
    expect(post.request.body.stockQuantity).toBe(5);
    post.flush({ msg: 'ok' });

    http.expectOne(base + 'list').flush([]);
  });

  it('aggiorna e ricarica la lista', () => {
    service.update({ id: 1, productId: 2, size: 'M', color: 'NERO', stockQuantity: 6 }).subscribe();

    const patch = http.expectOne(base + 'update');
    expect(patch.request.method).toBe('PATCH');
    patch.flush({ msg: 'ok' });

    http.expectOne(base + 'list').flush([]);
  });

  it('cancella e ricarica la lista', () => {
    service.delete(1).subscribe();

    const del = http.expectOne(base + 'delete/1');
    expect(del.request.method).toBe('DELETE');
    del.flush({ msg: 'ok' });

    http.expectOne(base + 'list').flush([]);
  });
});
