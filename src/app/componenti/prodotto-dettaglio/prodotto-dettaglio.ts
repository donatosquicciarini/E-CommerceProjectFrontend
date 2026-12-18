import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute } from '@angular/router';
import { AuthServices } from '../../auth/auth-services';
import { Login } from '../../dialogs/login/login';
import { ProductsDTO, ProductsVariantDTO, ReviewsDTO } from '../../models/dto';
import { CartItemReq, ReviewsReq } from '../../models/dto-input';
import { CarrelloServices } from '../../services/carrello-services';
import { ImmaginiServices } from '../../services/immagini-services';
import { ProdottiServices } from '../../services/prodotti-services';
import { RecensioniServices } from '../../services/recensioni-services';
import { UtilitiesServices } from '../../services/utilities-services';
import { VariantiServices } from '../../services/varianti-services';

@Component({
  selector: 'app-prodotto-dettaglio',
  imports: [CurrencyPipe, DecimalPipe, FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule, MatInputModule,
    MatSelectModule],
  templateUrl: './prodotto-dettaglio.html',
  styleUrl: './prodotto-dettaglio.css',
})
export class ProdottoDettaglio implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly prodottiServices = inject(ProdottiServices);
  private readonly variantiServices = inject(VariantiServices);
  private readonly recensioniServices = inject(RecensioniServices);
  private readonly immaginiServices = inject(ImmaginiServices);
  private readonly carrelloServices = inject(CarrelloServices);
  private readonly auth = inject(AuthServices);
  private readonly util = inject(UtilitiesServices);
  private readonly snackBar = inject(MatSnackBar);

  private prodottoId = 0;
  prodotto = signal<ProductsDTO | null>(null);
  imageUrl = signal<string | null>(null);
  varianti = this.variantiServices.variantiProdotto;
  recensioni = this.recensioniServices.recensioniProdotto;
  media = signal<number>(0);

  size = signal<string | null>(null);
  color = signal<string | null>(null);
  quantity = signal(1);
  msg = signal('');            // errori di prodotto e carrello
  msgRecensioni = signal('');  // errori delle recensioni, mostrati nella loro scheda

  rating = signal(5);
  commento = signal('');

  recensioneModificata = signal<ReviewsDTO | null>(null);
  ratingModifica = signal(5);
  commentoModifica = signal('');
  confirmRemove = signal<number | null>(null);   // id della recensione da cancellare, come confirmRemove nelle finestre

  // solo varianti attive e con pezzi disponibili
  disponibili = computed(() => this.varianti().filter(v => v.active && v.stockQuantity > 0));
  sizes = computed(() => [...new Set(this.disponibili().map(v => v.size))]);
  colors = computed(() => [...new Set(this.disponibili().map(v => v.color))]);
  selezionata = computed(() => this.varianti().find(v =>
    v.size === this.size() && v.color === this.color() && v.active && v.stockQuantity > 0) ?? null);

  ngOnInit(): void {
    this.prodottoId = Number(this.route.snapshot.paramMap.get('id'));
    // le liste sono nei service: senza svuotarle si vedrebbero per un attimo quelle del prodotto aperto prima
    this.variantiServices.variantiProdotto.set([]);
    this.recensioniServices.recensioniProdotto.set([]);
    this.prodottiServices.getById(this.prodottoId).subscribe({
      next: (p) => {
        this.prodotto.set(p);
        if (p.imageUrl?.startsWith('http')) {
          this.imageUrl.set(p.imageUrl);   // già un indirizzo completo
        } else if (p.imageUrl) {
          this.immaginiServices.getUrl(p.imageUrl).subscribe({
            next: (r) => this.imageUrl.set(r.msg),
          });
        }
      },
      error: (err: HttpErrorResponse) => this.msg.set(err.error?.msg ?? 'Prodotto non disponibile')
    });

    this.variantiServices.listByProduct(this.prodottoId);
    this.caricaRecensioni();
  }

  private caricaRecensioni() {
    this.recensioniServices.listByProduct(this.prodottoId);
    this.recensioniServices.averageRating(this.prodottoId).subscribe({
      next: (r) => this.media.set(r),
    });
  }

  addToCart() {
    const variante = this.selezionata();
    if (!variante) {
      this.msg.set('Seleziona una taglia e un colore disponibili');
      return;
    }
    if (this.quantity() < 1 || this.quantity() > 10) {
      this.msg.set('La quantità deve essere tra 1 e 10');
      return;
    }
    this.msg.set('');
    // come carello-facade-service del prof: se non è loggato apre il login e, se va bene, aggiunge
    if (!this.auth.grant().isLogged) {
      this.util.openDialog(Login, {}, { width: '500px' }).afterClosed()
        .subscribe(ok => { if (ok) this.aggiungi(variante); });
      return;
    }
    this.aggiungi(variante);
  }

  private aggiungi(variante: ProductsVariantDTO) {
    const body: CartItemReq = { variantId: variante.id, quantity: this.quantity() };
    this.carrelloServices.addItem(body).subscribe({
      next: () => this.snackBar.open('Aggiunto al carrello', 'Chiudi', { duration: 3000 }),
      error: (err: HttpErrorResponse) => this.msg.set(err.error?.msg ?? 'Errore durante l\'aggiunta al carrello')
    });
  }

  creaRecensione() {
    this.msgRecensioni.set('');
    if (!this.auth.grant().isLogged) {
      this.util.openDialog(Login, {}, { width: '500px' }).afterClosed()
        .subscribe(ok => { if (ok) this.creaRecensione(); });
      return;
    }

    const body: ReviewsReq = {
      productId: this.prodottoId,
      rating: this.rating(),
      comment: this.commento().trim() || undefined
    };
    this.recensioniServices.create(body).subscribe({
      next: () => {
        this.commento.set('');
        this.rating.set(5);
        this.caricaRecensioni();
        this.snackBar.open('Recensione pubblicata', 'Chiudi', { duration: 3000 });
      },
      error: (err: HttpErrorResponse) => this.showErrorRecensioni(err, 'Errore durante la pubblicazione')
    });
  }

  iniziaModifica(recensione: ReviewsDTO) {
    this.msgRecensioni.set('');
    this.confirmRemove.set(null);
    this.recensioneModificata.set(recensione);
    this.ratingModifica.set(recensione.rating);
    this.commentoModifica.set(recensione.comment ?? '');
  }

  annullaModifica() {
    this.recensioneModificata.set(null);
  }

  salvaModifica() {
    const recensione = this.recensioneModificata();
    if (!recensione) return;

    this.msgRecensioni.set('');
    const body: ReviewsReq = {
      id: recensione.id,
      productId: recensione.productId,
      rating: this.ratingModifica(),
      // si manda anche vuoto: senza campo il backend lascerebbe il vecchio commento
      comment: this.commentoModifica().trim()
    };
    this.recensioniServices.update(body).subscribe({
      next: () => {
        this.recensioneModificata.set(null);
        this.caricaRecensioni();
        this.snackBar.open('Recensione aggiornata', 'Chiudi', { duration: 3000 });
      },
      error: (err: HttpErrorResponse) => this.showErrorRecensioni(err, 'Errore durante l\'aggiornamento')
    });
  }

  cancellaRecensione(recensione: ReviewsDTO) {
    this.msgRecensioni.set('');
    this.confirmRemove.set(null);
    this.recensioniServices.delete(recensione.id).subscribe({
      next: () => {
        this.caricaRecensioni();
        this.snackBar.open('Recensione cancellata', 'Chiudi', { duration: 3000 });
      },
      error: (err: HttpErrorResponse) => this.showErrorRecensioni(err, 'Errore durante la cancellazione')
    });
  }

  private showErrorRecensioni(err: HttpErrorResponse, defaultMsg: string) {
    this.msgRecensioni.set(err.status === 0 ? 'Backend non raggiungibile' : err.error?.msg ?? defaultMsg);
  }

  // pulsante di cancellazione solo per la propria recensione
  isMia(recensione: ReviewsDTO): boolean {
    return recensione.userId === this.auth.grant().userId;
  }
}
