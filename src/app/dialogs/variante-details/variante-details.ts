import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Color, COLORS, ProductsVariantDTO, Size, SIZES } from '../../models/dto';
import { ProductsVariantReq } from '../../models/dto-input';
import { ProdottiServices } from '../../services/prodotti-services';
import { VariantiServices } from '../../services/varianti-services';

// mode 'C' = nuova variante, mode 'U' = modifica
@Component({
  selector: 'app-variante-details',
  imports: [ReactiveFormsModule, MatButtonModule, MatCheckboxModule, MatDialogModule, MatFormFieldModule, MatIconModule,
    MatInputModule, MatSelectModule],
  templateUrl: './variante-details.html',
  styleUrl: './variante-details.css',
})
export class VarianteDetails implements OnInit {
  private readonly data = inject<{ variante: ProductsVariantDTO | null, mode: 'C' | 'U' }>(MAT_DIALOG_DATA);
  private readonly variantiServices = inject(VariantiServices);
  private readonly prodottiServices = inject(ProdottiServices);
  private readonly dialogRef = inject(MatDialogRef<VarianteDetails>);
  private readonly snackBar = inject(MatSnackBar);

  readonly sizes = SIZES;
  readonly colors = COLORS;
  prodotti = this.prodottiServices.prodotti;   // già caricati dalla pagina

  variante = signal<ProductsVariantDTO | null>(null);
  mod: 'C' | 'U' = 'C';
  msg = signal('');
  confirmRemove = signal(false);

  // stessi limiti del backend
  updateForm: FormGroup = new FormGroup({
    productId: new FormControl(null, Validators.required),
    size: new FormControl(null, Validators.required),
    color: new FormControl(null, Validators.required),
    stockQuantity: new FormControl(null, [Validators.required, Validators.min(0)]),
    active: new FormControl(true)
  });

  constructor() {
    if (this.data) {
      this.variante.set(this.data.variante);
      this.mod = this.data.mode;
    }
  }

  ngOnInit(): void {
    if (this.mod === 'U') {
      this.updateForm.patchValue({
        productId: this.variante().productId,
        size: this.variante().size,
        color: this.variante().color,
        stockQuantity: this.variante().stockQuantity,
        active: this.variante().active
      });
      // prodotto, taglia e colore non si cambiano: il backend li ignora in modifica
      this.updateForm.controls['productId'].disable();
      this.updateForm.controls['size'].disable();
      this.updateForm.controls['color'].disable();
    }
  }

  onSubmit() {
    this.msg.set('');
    if (this.mod === 'C') this.onCreate();
    if (this.mod === 'U') this.onUpdate();
  }

  onCreate() {
    this.variantiServices.create(this.buildBody()).subscribe({
      next: () => this.closeWith('Variante creata'),
      error: (err: HttpErrorResponse) => this.showError(err, 'Errore durante la creazione')
    });
  }

  onUpdate() {
    this.variantiServices.update({ id: this.variante().id, ...this.buildBody() }).subscribe({
      next: () => this.closeWith('Variante aggiornata'),
      error: (err: HttpErrorResponse) => this.showError(err, 'Errore durante il salvataggio')
    });
  }

  remove() {
    this.msg.set('');
    this.variantiServices.delete(this.variante().id).subscribe({
      next: () => this.closeWith('Variante cancellata'),
      error: (err: HttpErrorResponse) => {
        this.confirmRemove.set(false);
        this.showError(err, 'Errore durante la cancellazione');
      }
    });
  }

  // il backend vuole tutti i campi anche in modifica, tranne l'id che va a parte
  private buildBody(): ProductsVariantReq {
    // getRawValue perché i campi disabilitati in modifica devono comunque essere inviati
    const raw = this.updateForm.getRawValue();
    return {
      productId: raw.productId,
      size: raw.size as Size,
      color: raw.color as Color,
      stockQuantity: raw.stockQuantity,
      active: raw.active
    };
  }

  // la lista la ricarica già VariantiServices
  private closeWith(testo: string) {
    this.dialogRef.close(true);
    this.snackBar.open(testo, 'Chiudi', { duration: 3000 });
  }

  private showError(err: HttpErrorResponse, defaultMsg: string) {
    if (err.status === 0) {
      this.msg.set('Backend non raggiungibile');
    } else {
      this.msg.set(err.error?.msg ?? defaultMsg);
    }
  }
}
