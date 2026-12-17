import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { APP_SETTING } from '../../setting/token';
import { VarianteDetails } from './variante-details';

describe('VarianteDetails', () => {
  const variante = { id: 9, productId: 3, size: 'M' as const, color: 'NERO' as const,
    stockQuantity: 4, active: true };

  function create(mode: 'C' | 'U') {
    TestBed.configureTestingModule({
      imports: [VarianteDetails],
      providers: [
        { provide: APP_SETTING, useValue: { apiUrl: 'http://localhost:9090/rest/' } },
        { provide: MAT_DIALOG_DATA, useValue: { variante: mode === 'U' ? variante : null, mode } },
        { provide: MatDialogRef, useValue: { close: () => { } } },
        { provide: MatSnackBar, useValue: { open: () => { } } },
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    const fixture = TestBed.createComponent(VarianteDetails);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('in creazione permette di scegliere prodotto, taglia e colore', () => {
    const component = create('C');

    expect(component.updateForm.controls['productId'].enabled).toBe(true);
    expect(component.updateForm.controls['size'].enabled).toBe(true);
    expect(component.updateForm.controls['color'].enabled).toBe(true);
  });

  it('in modifica blocca prodotto, taglia e colore ma li invia comunque', () => {
    const component = create('U');

    expect(component.updateForm.controls['productId'].disabled).toBe(true);
    expect(component.updateForm.controls['size'].disabled).toBe(true);
    expect(component.updateForm.controls['color'].disabled).toBe(true);
    expect((component as any).buildBody()).toEqual({
      productId: 3, size: 'M', color: 'NERO', stockQuantity: 4, active: true
    });
  });
});
