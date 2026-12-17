import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UsersDTO } from '../../models/dto';
import { UsersReq } from '../../models/dto-input';
import { AutentificazioneServices } from '../../security/autentificazione-services';
import { UtenteServices } from '../../services/utente-services';

/*
 * La stessa finestra serve per due cose:
 * mode 'C' = registrazione di un nuovo utente
 * mode 'U' = modifica del proprio profilo (account contiene i dati attuali)
 */
@Component({
  selector: 'app-registrazione',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule],
  templateUrl: './registrazione.html',
  styleUrl: './registrazione.css',
})
export class Registrazione implements OnInit {
  private readonly data = inject<{ account: UsersDTO | null, mode: 'C' | 'U' }>(MAT_DIALOG_DATA);
  private readonly accountServices = inject(UtenteServices);
  private readonly autentificazioneServices = inject(AutentificazioneServices);
  private readonly dialogRef = inject(MatDialogRef<Registrazione>);
  private readonly snackBar = inject(MatSnackBar);

  account = signal<UsersDTO | null>(null);
  mod: 'C' | 'U' = 'C';
  msg = signal('');

  // stessi controlli di UsersReq nel backend
  updateForm: FormGroup = new FormGroup({
    username: new FormControl(null, [Validators.required, Validators.maxLength(100)]),
    firstName: new FormControl(null, [Validators.required, Validators.maxLength(100)]),
    lastName: new FormControl(null, [Validators.required, Validators.maxLength(100)]),
    email: new FormControl(null, [Validators.required, Validators.email, Validators.maxLength(100)]),
    password: new FormControl(null, [Validators.required, Validators.minLength(8), Validators.maxLength(50)]),
    passwordControl: new FormControl(null, Validators.required)
  });

  constructor() {
    if (this.data) {
      this.account.set(this.data.account);
      this.mod = this.data.mode;
    }
  }

  ngOnInit(): void {
    if (this.mod === 'U') {
      this.updateForm.patchValue({
        username: this.account().username,
        firstName: this.account().firstName,
        lastName: this.account().lastName,
        email: this.account().email
      });

      // nel profilo la password è facoltativa: vuota = invariata
      for (const campo of ['password', 'passwordControl']) {
        this.updateForm.controls[campo].removeValidators(Validators.required);
        this.updateForm.controls[campo].updateValueAndValidity();
      }
    }
  }

  onSubmit() {
    this.msg.set('');

    // '' e null valgono entrambi "campo vuoto"
    if ((this.updateForm.value.password || '') !== (this.updateForm.value.passwordControl || '')) {
      this.msg.set('Le password non coincidono');
      return;
    }

    if (this.mod === 'C') this.onSubmitCreate();
    if (this.mod === 'U') this.onSubmitUpdate();
  }

  onSubmitUpdate() {
    // il backend vuole tutti i campi, anche quelli non modificati
    const updateBody: UsersReq = {
      id: this.account().id,
      username: this.updateForm.value.username,
      firstName: this.updateForm.value.firstName,
      lastName: this.updateForm.value.lastName,
      email: this.updateForm.value.email
    };

    if (this.updateForm.value.password) {
      updateBody.password = this.updateForm.value.password;
    }

    this.accountServices.updateProfile(updateBody).subscribe({
      next: () => {
        this.dialogRef.close(true);
        this.snackBar.open('Profilo aggiornato', 'Chiudi', { duration: 3000 });
        this.autentificazioneServices.me().subscribe();   // aggiorna lo username nella barra
      },
      error: (err: HttpErrorResponse) => this.showError(err, 'Errore durante il salvataggio')
    });
  }

  onSubmitCreate() {
    // il ruolo non si invia: il backend crea sempre un USER
    this.accountServices.create({
      username: this.updateForm.value.username,
      firstName: this.updateForm.value.firstName,
      lastName: this.updateForm.value.lastName,
      email: this.updateForm.value.email,
      password: this.updateForm.value.password
    }).subscribe({
      next: () => {
        this.dialogRef.close(true);
        this.snackBar.open('Registrazione completata: ora puoi accedere', 'Chiudi', { duration: 3000 });
      },
      error: (err: HttpErrorResponse) => this.showError(err, 'Errore durante la registrazione')
    });
  }

  private showError(err: HttpErrorResponse, defaultMsg: string) {
    if (err.status === 0) {
      this.msg.set('Backend non raggiungibile');
    } else {
      this.msg.set(err.error?.msg ?? defaultMsg);
    }
  }
}
