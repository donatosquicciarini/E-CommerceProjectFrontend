import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ProdottoDetails } from '../../dialogs/prodotto-details/prodotto-details';
import { Brand, BRANDS, ProductsDTO } from '../../models/dto';
import { CategorieServices } from '../../services/categorie-services';
import { ProdottiServices } from '../../services/prodotti-services';
import { UtilitiesServices } from '../../services/utilities-services';
import { Upload } from '../../dialogs/upload/upload';

@Component({
  selector: 'app-gestione-prodotti',
  imports: [CurrencyPipe, FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule, MatInputModule,
    MatSelectModule],
  templateUrl: './gestione-prodotti.html',
  styleUrl: './gestione-prodotti.css',
})
export class GestioneProdotti implements OnInit {
  private readonly prodottiServices = inject(ProdottiServices);
  private readonly categorieServices = inject(CategorieServices);
  private readonly util = inject(UtilitiesServices);

  readonly brands = BRANDS;
  categorie = this.categorieServices.categorie;

  name = signal('');
  categoryId = signal<number | null>(null);
  brand = signal<Brand | null>(null);

  // il backend restituisce tutti i prodotti: i filtri si applicano qui,
  // e computed ricalcola l'elenco da solo quando cambia un filtro o la lista
  prodotti = computed(() => this.prodottiServices.prodotti().filter(prod =>
    prod.name.toLowerCase().includes(this.name().trim().toLowerCase()) &&
    (!this.categoryId() || prod.categoryId === this.categoryId()) &&
    (!this.brand() || prod.brand === this.brand())
  ));

  ngOnInit(): void {
    this.categorieServices.list();   // per il filtro, la tabella e la finestra
    this.prodottiServices.list();
  }

  // il prodotto contiene solo l'id della categoria: il nome si cerca nell'elenco
  nomeCategoria(id: number): string {
    return this.categorie().find(cat => cat.id === id)?.name ?? '';
  }

  create() {
    this.callDialog(null, 'C');
  }

  onSelectedProdotto(prod: ProductsDTO) {
    this.callDialog(prod, 'U');
  }

 // la foto si carica solo su un prodotto che esiste già: serve il suo id
  onFoto(prod: ProductsDTO) {
    this.util.openDialog(Upload, { prodotto: prod }, { width: '500px' });
  }

  private callDialog(prod: ProductsDTO | null, mode: 'C' | 'U') {
    this.util.openDialog(ProdottoDetails, { prodotto: prod, mode: mode }, { width: '500px' });
  }
  
}