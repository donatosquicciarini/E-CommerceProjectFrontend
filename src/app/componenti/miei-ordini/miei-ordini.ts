import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { OrdersDTO, OrderStatus } from '../../models/dto';
import { STATO_ORDINE } from '../../models/stato-ordine';
import { OrdiniServices } from '../../services/ordini-services';

@Component({
  selector: 'app-miei-ordini',
  imports: [CurrencyPipe, DatePipe, MatButtonModule, MatCardModule, MatIconModule, RouterLink],
  templateUrl: './miei-ordini.html',
  styleUrl: './miei-ordini.css',
})
export class MieiOrdini implements OnInit {
  private readonly ordiniServices = inject(OrdiniServices);
  private readonly router = inject(Router);

  ordini = this.ordiniServices.mieiOrdini;

  caricato = signal(false);   // distingue "sto caricando" da "non hai ordini"
  msg = signal('');

  ngOnInit(): void {
    this.ordiniServices.myOrders().subscribe({
      next: () => this.caricato.set(true),
      error: (err: HttpErrorResponse) => {
        this.caricato.set(true);
        this.msg.set(err.status === 0 ? 'Backend non raggiungibile' : err.error?.msg ?? 'Errore');
      }
    });
  }

  apri(ordine: OrdersDTO) {
    this.router.navigate(['/ordini', ordine.id]);
  }

  // somma delle quantità (2 paia + 1 paio = 3 articoli)
  numeroArticoli(ordine: OrdersDTO): number {
    return ordine.items.reduce((somma, r) => somma + r.quantity, 0);
  }

  // lo stato arriva in inglese: l'etichetta italiana si cerca nell'elenco
  etichetta(status: OrderStatus): string {
    return STATO_ORDINE.find(s => s.value === status)?.label ?? status;
  }
}