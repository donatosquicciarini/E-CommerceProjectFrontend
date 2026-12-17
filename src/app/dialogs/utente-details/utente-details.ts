import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthServices } from '../../auth/auth-services';
import { UsersDTO } from '../../models/dto';
import { UsersReq } from '../../models/dto-input';
import { AutentificazioneServices } from '../../security/autentificazione-services';
import { UtenteServices } from '../../services/utente-services';

/*
 * Finestra dell'admin: come Registrazione, ma in più ha il ruolo e la cancellazione.
 * mode 'C' = nuovo utente, mode 'U' = modifica (account contiene i dati attuali)
 */
@Component({
  selector: 'app-utente-details',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule,
    MatRadioModule],
  templateUrl: './utente-details.html',
  styleUrl: './utente-details.css',
})
export class UtenteDetails implements OnInit {
  private readonly data = inject<{ account: UsersDTO | null, mode: 'C' | 'U' }>(MAT_DIALOG_DATA);
  private readonly accountServices = inject(UtenteServices);
  private readonly autentificazioneServices = inject(AutentificazioneServices);
  private readonly auth = inject(AuthServices);
  private readonly dialogRef = inject(MatDialogRef<UtenteDetails>);
  private readonly snackBar = inject(MatSnackBar);

  account = signal<UsersDTO | null>(null);
  mod: 'C' | 'U' = 'C';
  msg = signal('');
  confirmRemove = signal(false);

  // l'admin sta modificando sé stesso
  isMe = false;

  // stessi controlli di UsersReq nel backend
  updateForm: FormGroup = new FormGroup({
    username: new FormControl(null, [Validators.required, Validators.maxLength(100)]),
    firstName: new FormControl(null, [Validators.required, Validators.maxLength(100)]),
    lastName: new FormControl(null, [Validators.required, Validators.maxLength(100)]),
    email: new FormControl(null, [Validators.required, Validators.email, Validators.maxLength(100)]),
    password: new FormControl(null, [Validators.required, Validators.minLength(8), Validators.maxLength(50)]),
    passwordControl: new FormControl(null, Validators.required),
    role: new FormControl('USER', Validators.required)
  });

  constructor() {
    if (this.data) {
      this.account.set(this.data.account);
      this.mod = this.data.mode;
      this.isMe = this.data.account?.id === this.auth.grant().userId;
    }
  }

  ngOnInit(): void {
    if (this.mod === 'U') {
      this.updateForm.patchValue({
        username: this.account().username,
        firstName: this.account().firstName,
        lastName: this.account().lastName,
        email: this.account().email,
        role: this.account().role
      });

      // in modifica la password è facoltativa: vuota = invariata
      for (const campo of ['password', 'passwordControl']) {
        this.updateForm.controls[campo].removeValidators(Validators.required);
        this.updateForm.controls[campo].updateValueAndValidity();
      }

      // togliendosi il ruolo, l'unico admin resterebbe fuori dalla gestione
      if (this.isMe) this.updateForm.controls['role'].disable();
    }
  }

  onSubmit() {
    this.msg.set('');

    // '' e null valgono entrambi "campo vuoto"
    if ((this.updateForm.value.password || '') !== (this.updateForm.value.passwordControl || '')) {
      this.msg.set('Le password non coincidono');
      return;
    }

    if (this.mod === 'U') this.onUpdate();
    if (this.mod === 'C') this.onCreate();
  }

  onUpdate() {
    // il backend vuole tutti i campi, anche quelli non modificati
    const updateBody: UsersReq = {
      id: this.account().id,
      username: this.updateForm.value.username,
      firstName: this.updateForm.value.firstName,
      lastName: this.updateForm.value.lastName,
      email: this.updateForm.value.email,
      role: this.updateForm.value.role   // campo disattivato = non inviato: il ruolo resta quello
    };

    if (this.updateForm.value.password) {
      updateBody.password = this.updateForm.value.password;
    }

    this.accountServices.updateAdmin(updateBody).subscribe({
      next: () => {
        this.closeWith('Utente aggiornato');
        if (this.isMe) this.autentificazioneServices.me().subscribe();   // aggiorna lo username nella barra
      },
      error: (err: HttpErrorResponse) => this.showError(err, 'Errore durante il salvataggio')
    });
  }

  onCreate() {
    this.accountServices.create({
      username: this.updateForm.value.username,
      firstName: this.updateForm.value.firstName,
      lastName: this.updateForm.value.lastName,
      email: this.updateForm.value.email,
      password: this.updateForm.value.password,
      role: this.updateForm.value.role
    }).subscribe({
      next: () => this.closeWith('Utente creato'),
      error: (err: HttpErrorResponse) => this.showError(err, 'Errore durante la creazione')
    });
  }

  remove() {
    this.msg.set('');

    this.accountServices.delete(this.account().id).subscribe({
      next: () => this.closeWith('Utente cancellato'),
      error: (err: HttpErrorResponse) => {
        this.confirmRemove.set(false);
        this.showError(err, 'Errore durante la cancellazione');
      }
    });
  }

  // la lista la ricarica già UtenteServices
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
