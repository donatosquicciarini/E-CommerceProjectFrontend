import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { UtenteDetails } from '../../dialogs/utente-details/utente-details';
import { Role, UsersDTO } from '../../models/dto';
import { UtenteServices } from '../../services/utente-services';
import { UtilitiesServices } from '../../services/utilities-services';

@Component({
  selector: 'app-gestione-utenti',
  imports: [FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSelectModule],
  templateUrl: './gestione-utenti.html',
  styleUrl: './gestione-utenti.css',
})
export class GestioneUtenti implements OnInit, OnDestroy {
  private readonly accountServices = inject(UtenteServices);
  private readonly util = inject(UtilitiesServices);

  username = signal('');
  firstName = signal('');
  lastName = signal('');
  role = signal<Role | null>(null);

  // il backend restituisce tutti gli utenti: i filtri si applicano qui,
  // e computed ricalcola l'elenco da solo quando cambia un filtro o la lista
  accounts = computed(() => this.accountServices.accounts().filter(acc =>
    this.contiene(acc.username, this.username()) &&
    this.contiene(acc.firstName, this.firstName()) &&
    this.contiene(acc.lastName, this.lastName()) &&
    (!this.role() || acc.role === this.role())
  ));

  ngOnInit(): void {
    this.accountServices.list();
  }

  // uscendo dalla pagina (anche con il logout) i dati degli utenti non restano in memoria
  ngOnDestroy(): void {
    this.accountServices.accounts.set([]);
  }

  create() {
    this.callDialog(null, 'C');
  }

  onSelectedAccount(acc: UsersDTO) {
    this.callDialog(acc, 'U');
  }

  private callDialog(acc: UsersDTO | null, mode: 'C' | 'U') {
    this.util.openDialog(UtenteDetails, { account: acc, mode: mode }, { width: '500px' });
  }

  private contiene(valore: string, filtro: string): boolean {
    return valore.toLowerCase().includes(filtro.trim().toLowerCase());
  }
}
