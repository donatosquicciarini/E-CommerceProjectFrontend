import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthServices } from '../../auth/auth-services';
import { OrderItemsDTO, OrdersDTO } from '../../models/dto';
import { STATO_ORDINE } from '../../models/stato-ordine';
import { OrdiniServices } from '../../services/ordini-services';

@Component({
  selector: 'app-ordine-dettaglio',
  imports: [CurrencyPipe, DatePipe, MatButtonModule, MatCardModule, MatIconModule, RouterLink],
  templateUrl: './ordine-dettaglio.html',
  styleUrl: './ordine-dettaglio.css',
})
export class OrdineDettaglio implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly ordiniServices = inject(OrdiniServices);
  private readonly auth = inject(AuthServices);
  private readonly snackBar = inject(MatSnackBar);

  // l'id arriva dall'indirizzo: /ordini/5
  private readonly id = Number(this.route.snapshot.paramMap.get('id'));

  ordine = signal<OrdersDTO | null>(null);
  urlImmagini = this.ordiniServices.urlImmagini;
  stati = STATO_ORDINE;
  msg = signal('');
  occupato = signal(false);   // true mentre paga/annulla è in corso
  confirmCancel = signal(false);   // conferma nella pagina, come confirmRemove nelle finestre

  // le azioni del cliente compaiono solo sul proprio ordine (l'admin usa la gestione ordini)
  mio = computed(() => this.ordine()?.user.id === this.auth.grant().userId);

  // stesse regole di OrdersImpl.transizioneAmmessa nel backend
  puoPagare = computed(() => this.mio() && this.ordine()?.status === 'PENDING_PAYMENT');
  puoAnnullare = computed(() => {
    const s = this.ordine()?.status;
    return this.mio() && (s === 'PENDING_PAYMENT' || s === 'PAID');
  });

  ngOnInit(): void {
    this.carica();
  }

  carica() {
    this.ordiniServices.getById(this.id).subscribe({
      next: (o) => {
        this.ordine.set(o);
        this.ordiniServices.caricaImmagini([o]);
      },
      error: (err: HttpErrorResponse) => this.showError(err)
    });
  }

  paga() {
    this.esegui(this.ordiniServices.pay(this.id), 'Ordine pagato');
  }

  annulla() {
    this.confirmCancel.set(false);
    this.esegui(this.ordiniServices.cancel(this.id), 'Ordine annullato');
  }

  subtotale(r: OrderItemsDTO): number {
    return r.purchasePrice * r.quantity;
  }

  // esegue paga/annulla, mostra il messaggio e ricarica l'ordine
  private esegui(azione: Observable<object>, testo: string) {
    this.msg.set('');
    this.occupato.set(true);
    azione.subscribe({
      next: () => {
        this.occupato.set(false);
        this.snackBar.open(testo, 'Chiudi', { duration: 3000 });
        this.carica();
      },
      error: (err: HttpErrorResponse) => {
        this.occupato.set(false);
        this.showError(err);
      }
    });
  }

  private showError(err: HttpErrorResponse) {
    this.msg.set(err.status === 0 ? 'Backend non raggiungibile' : err.error?.msg ?? 'Errore');
  }
}