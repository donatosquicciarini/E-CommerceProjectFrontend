import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { CarrelloServices } from '../../services/carrello-services';
import { OrdiniServices } from '../../services/ordini-services';

@Component({
  selector: 'app-checkout',
  imports: [CurrencyPipe, ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit {
  private readonly carrelloServices = inject(CarrelloServices);
  private readonly ordiniServices = inject(OrdiniServices);
  private readonly router = inject(Router);

  carrello = this.carrelloServices.carrello;
  msg = signal('');
  invio = signal(false);   // true mentre l'ordine viene creato: evita doppi click

  // stessa regola del carrello: almeno una riga e tutte disponibili
  ordinabile = computed(() => {
    const c = this.carrello();
    return !!c && c.items.length > 0 && c.items.every(r => r.available);
  });

  // form reattivo, come nelle finestre di registrazione e gestione
  updateForm: FormGroup = new FormGroup({
    via: new FormControl(null, [Validators.required, Validators.maxLength(100)]),
    cap: new FormControl(null, [Validators.required, Validators.pattern('[0-9]{5}')]),
    citta: new FormControl(null, [Validators.required, Validators.maxLength(60)]),
    provincia: new FormControl(null, [Validators.required, Validators.pattern('[A-Za-z]{2}')])
  });

  ngOnInit(): void {
    // ricarico sempre: stock e disponibilità potrebbero essere cambiati
    this.carrelloServices.getCart();
  }

  onSubmit() {
    if (this.updateForm.invalid || this.invio() || !this.ordinabile()) return;

    this.msg.set('');
    this.invio.set(true);

    // i campi separati diventano la stringa che il backend salva
    const v = this.updateForm.value;
    const indirizzo = `${v.via.trim()}, ${v.cap} ${v.citta.trim()} (${v.provincia.toUpperCase()})`;

    this.ordiniServices.createFromCart(indirizzo).pipe(
      // createFromCart non restituisce l'id: lo prendo dall'ordine più recente
      switchMap(() => this.ordiniServices.myOrders())
    ).subscribe({
      next: (ordini) => {
        this.carrelloServices.getCart();   // il carrello ora è vuoto: aggiorna anche il badge
        if (ordini.length > 0) {
          this.router.navigate(['/ordini', ordini[0].id]);
        } else {
          this.router.navigate(['/ordini']);
        }
      },
      error: (err: HttpErrorResponse) => {
        this.invio.set(false);
        this.showError(err);
      }
    });
  }

  private showError(err: HttpErrorResponse) {
    this.msg.set(err.status === 0 ? 'Backend non raggiungibile' : err.error?.msg ?? 'Errore');
  }
}
