import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { AutentificazioneServices } from '../../security/autentificazione-services';
import { UtilitiesServices } from '../../services/utilities-services';
import { Registrazione } from '../registrazione/registrazione';

@Component({
  selector: 'app-login',
  imports: [FormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly account = inject(AutentificazioneServices);
  private readonly dialogRef = inject(MatDialogRef<Login>);
  private readonly util = inject(UtilitiesServices);

  msg = signal('');

  onSubmit(signin: NgForm) {
    this.msg.set('');

    this.account.login({
      username: signin.form.value.username,
      password: signin.form.value.password
    }).subscribe({
      // token e dati dell'utente li ha già salvati AutentificazioneServices
      next: () => this.dialogRef.close(true),
      error: (err: HttpErrorResponse) => {
        if (err.status === 0) {
          this.msg.set('Backend non raggiungibile');
        } else {
          this.msg.set(err.error?.msg ?? 'Errore durante il login');
        }
      }
    });
  }

  registrazione() {
    this.util.openDialog(Registrazione, { account: null, mode: 'C' }, { width: '500px' });
  }
}
