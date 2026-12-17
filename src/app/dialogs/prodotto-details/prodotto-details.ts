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
import { BRANDS, ProductsDTO } from '../../models/dto';
import { ProductsReq } from '../../models/dto-input';
import { CategorieServices } from '../../services/categorie-services';
import { ProdottiServices } from '../../services/prodotti-services';

// mode 'C' = nuovo prodotto, mode 'U' = modifica
@Component({
  selector: 'app-prodotto-details',
  imports: [ReactiveFormsModule, MatButtonModule, MatCheckboxModule, MatDialogModule, MatFormFieldModule, MatIconModule,
    MatInputModule, MatSelectModule],
  templateUrl: './prodotto-details.html',
  styleUrl: './prodotto-details.css',
})
export class ProdottoDetails implements OnInit {
  private readonly data = inject<{ prodotto: ProductsDTO | null, mode: 'C' | 'U' }>(MAT_DIALOG_DATA);
  private readonly prodottiServices = inject(ProdottiServices);
  private readonly categorieServices = inject(CategorieServices);
  private readonly dialogRef = inject(MatDialogRef<ProdottoDetails>);
  private readonly snackBar = inject(MatSnackBar);

  readonly brands = BRANDS;
  categorie = this.categorieServices.categorie;   // già caricate dalla pagina

  prodotto = signal<ProductsDTO | null>(null);
  mod: 'C' | 'U' = 'C';
  msg = signal('');
  confirmRemove = signal(false);

  // stessi limiti del backend
  updateForm: FormGroup = new FormGroup({
    name: new FormControl(null, [Validators.required, Validators.maxLength(255)]),
    categoryId: new FormControl(null, Validators.required),
    brand: new FormControl(null, Validators.required),
    description: new FormControl(null, Validators.maxLength(1000)),
    price: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(99999999.99)]),
    active: new FormControl(true)
  });

  constructor() {
    if (this.data) {
      this.prodotto.set(this.data.prodotto);
      this.mod = this.data.mode;
    }
  }

  ngOnInit(): void {
    if (this.mod === 'U') {
      this.updateForm.patchValue({
        name: this.prodotto().name,
        categoryId: this.prodotto().categoryId,
        brand: this.prodotto().brand,
        description: this.prodotto().description,
        price: this.prodotto().price,
        active: this.prodotto().active
      });
    }
  }

  onSubmit() {
    this.msg.set('');
    if (this.mod === 'C') this.onCreate();
    if (this.mod === 'U') this.onUpdate();
  }

  onCreate() {
    this.prodottiServices.create(this.buildBody()).subscribe({
      next: () => this.closeWith('Prodotto creato'),
      error: (err: HttpErrorResponse) => this.showError(err, 'Errore durante la creazione')
    });
  }

  onUpdate() {
    this.prodottiServices.update({ id: this.prodotto().id, ...this.buildBody() }).subscribe({
      next: () => this.closeWith('Prodotto aggiornato'),
      error: (err: HttpErrorResponse) => this.showError(err, 'Errore durante il salvataggio')
    });
  }

  remove() {
    this.msg.set('');
    this.prodottiServices.delete(this.prodotto().id).subscribe({
      next: () => this.closeWith('Prodotto cancellato'),
      error: (err: HttpErrorResponse) => {
        this.confirmRemove.set(false);
        this.showError(err, 'Errore durante la cancellazione');
      }
    });
  }

  // il backend vuole tutti i campi anche in modifica; la foto non si manda e resta quella attuale
  private buildBody(): ProductsReq {
    return {
      name: this.updateForm.value.name,
      categoryId: this.updateForm.value.categoryId,
      brand: this.updateForm.value.brand,
      description: this.updateForm.value.description,
      price: this.updateForm.value.price,
      active: this.updateForm.value.active
    };
  }

  // la lista la ricarica già ProdottiServices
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