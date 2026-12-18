import { Component, inject, OnInit, signal} from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { OrdiniServices } from '../../services/ordini-services';
import { STATO_ORDINE } from '../../models/stato-ordine';
import { ORDER_STATUSES, OrdersDTO, OrderStatus } from '../../models/dto';

@Component({
  imports: [FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule, MatSelectModule, CurrencyPipe, DatePipe],
  selector: 'app-gestione-ordini',
  styleUrl: './gestione-ordini.css',
  templateUrl: './gestione-ordini.html',
})
export class GestioneOrdini implements OnInit {
  private readonly ordiniServices = inject(OrdiniServices);
  private readonly router = inject(Router);

  ordini = this.ordiniServices.ordini;
  readonly elencoStati = ORDER_STATUSES;

  stato = signal<OrderStatus | null>(null);

  ngOnInit(): void {
    this.ordiniServices.list();
  }

  search() {
    if (this.stato() == null) {
      this.ordiniServices.list();
    } else {
      this.ordiniServices.listByStatus(this.stato()!);
    }
  }

  onSelected(ordine: OrdersDTO) {
    this.router.navigate(['/ordini', ordine.id]);
  }

  // lo stato arriva in inglese: l'etichetta italiana si cerca nell'elenco
  etichetta(status: OrderStatus): string {
    return STATO_ORDINE.find(s => s.value === status)?.label ?? status;
  }
}
