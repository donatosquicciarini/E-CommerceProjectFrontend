import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { OrdersDTO } from '../../models/dto';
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
  urlImmagini = this.ordiniServices.urlImmagini;
  stati = STATO_ORDINE;

  caricato = signal(false);   // distingue "sto caricando" da "non hai ordini"
  msg = signal('');

  ngOnInit(): void {
    this.ordiniServices.myOrders().subscribe({
      next: (r) => {
        this.caricato.set(true);
        this.ordiniServices.caricaImmagini(r);
      },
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
}