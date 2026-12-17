import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
// import { MatBadgeModule } from '@angular/material/badge';   // per il numero sul carrello
import { AuthServices } from '../../auth/auth-services';
import { Login } from '../../dialogs/login/login';
import { Registrazione } from '../../dialogs/registrazione/registrazione';
import { AutentificazioneServices } from '../../security/autentificazione-services';
import { UtenteServices } from '../../services/utente-services';
import { UtilitiesServices } from '../../services/utilities-services';

@Component({
  selector: 'app-dashboard',
  imports: [
    MatButtonModule, MatIconModule, MatListModule, MatSidenavModule, MatToolbarModule,
    RouterLink, RouterOutlet,
    // MatBadgeModule,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  public readonly auth = inject(AuthServices);
  private readonly routing = inject(Router);
  private readonly util = inject(UtilitiesServices);
  private readonly snackBar = inject(MatSnackBar);
  private readonly utenteServices = inject(UtenteServices);
  private readonly autentificazioneServices = inject(AutentificazioneServices);

  login() {
    this.util.openDialog(Login, {}, { width: '500px' });
  }

  // legge i dati dal backend, poi apre la finestra già riempita
  profile() {
    this.utenteServices.getById(this.auth.grant().userId).subscribe({
      next: (r) => this.util.openDialog(Registrazione, { account: r, mode: 'U' }, { width: '500px' }),
      error: (err: HttpErrorResponse) =>
        this.snackBar.open(err.error?.msg ?? 'Profilo non disponibile', 'Chiudi', { duration: 3000 })
    });
  }

  logout() {
    this.autentificazioneServices.logout().subscribe({
      next: () => this.routing.navigate(['/']),
      error: () => {
        // il cookie lo cancella il backend: se non risponde, ricaricando si torna loggati
        this.snackBar.open('Logout non completato: backend non raggiungibile', 'Chiudi', { duration: 3000 });
        this.routing.navigate(['/']);
      }
    });
  }
}
