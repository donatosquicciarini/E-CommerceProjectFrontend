import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CategoriesDTO } from '../../models/dto';
import { CategorieServices } from '../../services/categorie-services';

// mode 'C' = nuova categoria, mode 'U' = modifica
@Component({
  selector: 'app-categoria-details',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule],
  templateUrl: './categoria-details.html',
  styleUrl: './categoria-details.css',
})
export class CategoriaDetails implements OnInit {
  private readonly data = inject<{ categoria: CategoriesDTO | null, mode: 'C' | 'U' }>(MAT_DIALOG_DATA);
  private readonly categorieServices = inject(CategorieServices);
  private readonly dialogRef = inject(MatDialogRef<CategoriaDetails>);
  private readonly snackBar = inject(MatSnackBar);

  categoria = signal<CategoriesDTO | null>(null);
  mod: 'C' | 'U' = 'C';
  msg = signal('');
  confirmRemove = signal(false);

  updateForm: FormGroup = new FormGroup({
    name: new FormControl(null, Validators.required)
  });

  constructor() {
    if (this.data) {
      this.categoria.set(this.data.categoria);
      this.mod = this.data.mode;
    }
  }

  ngOnInit(): void {
    if (this.mod === 'U') {
      this.updateForm.patchValue({ name: this.categoria().name });
    }
  }

  onSubmit() {
    this.msg.set('');
    if (this.mod === 'C') this.onCreate();
    if (this.mod === 'U') this.onUpdate();
  }

  onCreate() {
    this.categorieServices.create({ name: this.updateForm.value.name }).subscribe({
      next: () => this.closeWith('Categoria creata'),
      error: (err: HttpErrorResponse) => this.showError(err, 'Errore durante la creazione')
    });
  }

  onUpdate() {
    this.categorieServices.update({ id: this.categoria().id, name: this.updateForm.value.name }).subscribe({
      next: () => this.closeWith('Categoria aggiornata'),
      error: (err: HttpErrorResponse) => this.showError(err, 'Errore durante il salvataggio')
    });
  }

  remove() {
    this.msg.set('');
    this.categorieServices.delete(this.categoria().id).subscribe({
      next: () => this.closeWith('Categoria cancellata'),
      error: (err: HttpErrorResponse) => {
        this.confirmRemove.set(false);
        this.showError(err, 'Errore durante la cancellazione');
      }
    });
  }

  // la lista la ricarica già CategorieServices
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