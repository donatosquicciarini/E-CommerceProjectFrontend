import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { VarianteDetails } from '../../dialogs/variante-details/variante-details';
import { Color, COLORS, ProductsVariantDTO, Size, SIZES } from '../../models/dto';
import { ProdottiServices } from '../../services/prodotti-services';
import { UtilitiesServices } from '../../services/utilities-services';
import { VariantiServices } from '../../services/varianti-services';

@Component({
  selector: 'app-gestione-varianti',
  imports: [FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule, MatInputModule,
    MatSelectModule],
  templateUrl: './gestione-varianti.html',
  styleUrl: './gestione-varianti.css',
})
export class GestioneVarianti implements OnInit {
  private readonly variantiServices = inject(VariantiServices);
  private readonly prodottiServices = inject(ProdottiServices);
  private readonly util = inject(UtilitiesServices);

  readonly sizes = SIZES;
  readonly colors = COLORS;
  prodotti = this.prodottiServices.prodotti;
  varianti = this.variantiServices.varianti;

  productId = signal<number | null>(null);
  size = signal<Size | null>(null);
  color = signal<Color | null>(null);
  active = signal<boolean | null>(null);

  // i filtri si applicano qui: la tabella si aggiorna da sola quando cambia un valore
  variantiFiltrate = computed(() => this.varianti().filter(variante =>
    (!this.productId() || variante.productId === this.productId()) &&
    (!this.size() || variante.size === this.size()) &&
    (!this.color() || variante.color === this.color()) &&
    (this.active() === null || variante.active === this.active())
  ));

  ngOnInit(): void {
    this.prodottiServices.list();   // per il filtro, la tabella e la finestra
    this.variantiServices.list();
  }

  // la variante contiene solo l'id del prodotto: il nome si cerca nell'elenco
  nomeProdotto(id: number): string {
    return this.prodotti().find(prod => prod.id === id)?.name ?? '';
  }

  create() {
    this.callDialog(null, 'C');
  }

  onSelectedVariante(variante: ProductsVariantDTO) {
    this.callDialog(variante, 'U');
  }

  private callDialog(variante: ProductsVariantDTO | null, mode: 'C' | 'U') {
    this.util.openDialog(VarianteDetails, { variante: variante, mode: mode }, { width: '500px' });
  }
}
