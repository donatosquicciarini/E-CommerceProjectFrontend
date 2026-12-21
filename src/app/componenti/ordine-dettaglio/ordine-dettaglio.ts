import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthServices } from '../../auth/auth-services';
import { OrderItemsDTO, OrdersDTO, OrderStatus } from '../../models/dto';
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
  msg = signal('');
  invio = signal(false);   // true mentre paga/annulla/avanza è in corso: evita doppi click
  confirmCancel = signal(false);   // conferma nella pagina, come confirmRemove nelle finestre

  // le azioni del cliente compaiono solo sul proprio ordine 
  mio = computed(() => this.ordine()?.user.id === this.auth.grant().userId);
  isAdmin = computed(() => this.auth.grant().isAdmin);

  // stesse regole di OrdersImpl.transizioneAmmessa nel backend
  puoPagare = computed(() => this.mio() && this.ordine()?.status === 'PENDING_PAYMENT');
  puoAnnullare = computed(() => {
    const s = this.ordine()?.status;
    return (this.mio() || this.isAdmin()) && (s === 'PENDING_PAYMENT' || s === 'PAID');
  });

  daAdmin = computed(() => !!this.ordine() && !this.mio());

  prossimoStato = computed(() => {
    if(!this.isAdmin()) return null;
    const s = this.ordine()?.status;
    if(s === 'PAID') return { stato: 'SHIPPED' as OrderStatus, testo: 'Segna spedito' };
    if(s === 'SHIPPED') return { stato: 'DELIVERED' as OrderStatus, testo: 'Segna consegnato' };
    return null;
  });

  ngOnInit(): void {
    this.carica();
  }

  carica() {
    this.ordiniServices.getById(this.id).subscribe({
      next: (o) => this.ordine.set(o),
      error: (err: HttpErrorResponse) => this.showError(err)
    });
  }

  paga() {
    this.msg.set('');
    this.invio.set(true);
    this.ordiniServices.pay(this.id).subscribe({
      next: () => {
        this.invio.set(false);
        this.carica();
        this.snackBar.open('Ordine pagato', 'Chiudi', { duration: 3000 });
      },
      error: (err: HttpErrorResponse) => {
        this.invio.set(false);
        this.showError(err);
      }
    });
  }

  annulla() {
    this.msg.set('');
    this.confirmCancel.set(false);
    this.invio.set(true);
    this.ordiniServices.cancel(this.id).subscribe({
      next: () => {
        this.invio.set(false);
        this.carica();
        this.snackBar.open('Ordine annullato', 'Chiudi', { duration: 3000 });
      },
      error: (err: HttpErrorResponse) => {
        this.invio.set(false);
        this.showError(err);
      }
    });
  }

  avanza() {
    this.msg.set('');
    const p = this.prossimoStato();
    if (p == null) return;
    this.invio.set(true);
    this.ordiniServices.changeStatus(this.id, p.stato).subscribe({
      next: () => {
        this.invio.set(false);
        this.carica();
        this.snackBar.open('Ordine: ' + this.etichetta(p.stato), 'Chiudi', { duration: 3000 });
      },
      error: (err: HttpErrorResponse) => {
        this.invio.set(false);
        this.showError(err);
      }
    });
  }

  subtotale(r: OrderItemsDTO): number {
    return r.purchasePrice * r.quantity;
  }

  // lo stato arriva in inglese: l'etichetta italiana si cerca nell'elenco
  etichetta(status: OrderStatus): string {
    return STATO_ORDINE.find(s => s.value === status)?.label ?? status;
  }

  private showError(err: HttpErrorResponse) {
    this.msg.set(err.status === 0 ? 'Backend non raggiungibile' : err.error?.msg ?? 'Errore');
  }
}