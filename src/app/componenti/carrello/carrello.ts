import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { CartItemsDTO } from '../../models/dto';
import { CarrelloServices } from '../../services/carrello-services';

@Component({
  selector: 'app-carrello',
  imports: [CurrencyPipe, MatButtonModule, MatCardModule, MatIconModule, RouterLink],
  templateUrl: './carrello.html',
  styleUrl: './carrello.css',
})
export class Carrello implements OnInit {
  private readonly carrelloServices = inject(CarrelloServices);

  carrello = this.carrelloServices.carrello;
  msg = signal('');

  ordinabile = computed(() => {
    const c = this.carrello();
    return !!c && c.items.length > 0 && c.items.every(r => r.available);
  });

  ngOnInit(): void {
    this.carrelloServices.getCart();
  }

  cambiaQuantita(riga: CartItemsDTO, quantita: number) {
    this.msg.set('');
    this.carrelloServices.updateItem({ id: riga.id, quantity: quantita }).subscribe({
      error: (err: HttpErrorResponse) => this.showError(err)
    });
  }

  elimina(riga: CartItemsDTO) {
    this.msg.set('');
    this.carrelloServices.deleteItem(riga.id).subscribe({
      error: (err: HttpErrorResponse) => this.showError(err)
    });
  }

  private showError(err: HttpErrorResponse) {
    this.msg.set(err.status === 0 ? 'Backend non raggiungibile' : err.error?.msg ?? 'Errore');
  }
}
