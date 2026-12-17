import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { APP_SETTING } from '../../setting/token';
import { ProdottoDettaglio } from './prodotto-dettaglio';

describe('ProdottoDettaglio', () => {
  const api = 'http://localhost:9090/rest/';
  const prodotto = {
    id: 3, categoryId: 1, name: 'Guantoni', brand: 'WINNING', description: 'Descrizione',
    price: 100, imageUrl: 'prodotto.png', active: true
  };
  const varianti = [
    { id: 10, productId: 3, size: 'M', color: 'NERO', stockQuantity: 4, active: true },
    { id: 11, productId: 3, size: 'L', color: 'NERO', stockQuantity: 0, active: true }
  ];
  const recensione = {
    id: 5, rating: 3, comment: 'Buono', reviewDate: '2026-12-17T10:00:00',
    userId: 1, username: 'menny', productId: 3
  };

  let fixture: ComponentFixture<ProdottoDettaglio>;
  let component: ProdottoDettaglio;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProdottoDettaglio],
      providers: [
        { provide: APP_SETTING, useValue: { apiUrl: api } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '3' }) } } },
        { provide: MatSnackBar, useValue: { open: () => { } } },
        { provide: MatDialog, useValue: { open: () => { } } },
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProdottoDettaglio);
    component = fixture.componentInstance;
    fixture.detectChanges();   // ngOnInit parte
  });

  afterEach(() => http.verify());

  function carica() {
    http.expectOne(api + 'products/getById?id=3').flush(prodotto);
    http.expectOne(api + 'utilities/public/getUrl?filename=prodotto.png')
      .flush({ msg: 'http://localhost:9090/images/prodotto.png' });
    http.expectOne(api + 'products-variants/list/product/3').flush(varianti);
    http.expectOne(api + 'reviews/list/product/3').flush([recensione]);
    http.expectOne(api + 'reviews/average/3').flush(4);
  }

  it('carica prodotto, immagine, varianti, recensioni e voto medio', () => {
    carica();
    fixture.detectChanges();

    expect(component.prodotto()?.name).toBe('Guantoni');
    expect(component.imageUrl()).toBe('http://localhost:9090/images/prodotto.png');
    expect(component.varianti().length).toBe(2);
    expect(component.recensioni().length).toBe(1);
    expect(component.media()).toBe(4);
  });

  it('mostra solo le varianti disponibili', () => {
    carica();

    expect(component.disponibili().length).toBe(1);
    expect(component.disponibili()[0].id).toBe(10);
    expect(component.sizes()).toEqual(['M']);
  });

  it('prepara i campi per modificare una recensione', () => {
    carica();

    component.iniziaModifica(recensione);

    expect(component.recensioneModificata()?.id).toBe(5);
    expect(component.ratingModifica()).toBe(3);
    expect(component.commentoModifica()).toBe('Buono');
  });

  it('annulla la modifica senza chiamare il backend', () => {
    carica();

    component.iniziaModifica(recensione);
    component.annullaModifica();

    expect(component.recensioneModificata()).toBeNull();
  });

  it('salva la modifica con PATCH e ricarica recensioni e media', () => {
    carica();

    component.iniziaModifica(recensione);
    component.ratingModifica.set(4);
    component.commentoModifica.set('Ottimo');
    component.salvaModifica();

    const patch = http.expectOne(api + 'reviews/update');
    expect(patch.request.method).toBe('PATCH');
    expect(patch.request.body).toEqual({ id: 5, productId: 3, rating: 4, comment: 'Ottimo' });
    patch.flush({ msg: 'ok' });

    http.expectOne(api + 'reviews/list').flush([]);
    http.expectOne(api + 'reviews/list/product/3').flush([]);
    http.expectOne(api + 'reviews/average/3').flush(5);

    expect(component.recensioneModificata()).toBeNull();
    expect(component.media()).toBe(5);
  });
});
