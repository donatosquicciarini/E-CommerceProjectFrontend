import { ComponentType } from '@angular/cdk/overlay';
import { inject, Service } from '@angular/core';
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';

@Service()
export class UtilitiesServices {
  private readonly dialog = inject(MatDialog);

  /*
   * Apre una finestra (dialog) qualsiasi:
   * T = componente del dialog
   * D = dati passati al dialog
   * R = valore restituito da afterClosed()
   */
  openDialog<T, D = any, R = any>(
    component: ComponentType<T>,
    data?: D,
    config?: MatDialogConfig<D>
  ): MatDialogRef<T, R> {
    const baseConfig: MatDialogConfig<D> = {
      width: '1100px',
      maxWidth: '90vw',
      height: 'auto',
      maxHeight: '90vh',
      data
    };

    return this.dialog.open<T, D, R>(component, {
      ...baseConfig,
      ...config   // per sovrascrivere qualcosa di specifico
    });
  }
}
