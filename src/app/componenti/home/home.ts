import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink } from '@angular/router';
import { Brand, BRANDS } from '../../models/dto';
import { CategorieServices } from '../../services/categorie-services';
import { ProdottiServices } from '../../services/prodotti-services';

@Component({
  selector: 'app-home',
  imports: [CurrencyPipe, FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule, MatInputModule,
    MatSelectModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private readonly prodottiServices = inject(ProdottiServices);
  private readonly categorieServices = inject(CategorieServices);

  readonly brands = BRANDS;
  categorie = this.categorieServices.categorie;
  msg = signal('');

  name = signal('');
  categoryId = signal<number | null>(null);
  brand = signal<Brand | null>(null);

  // il backend restituisce tutti i prodotti attivi: i filtri si applicano qui,
  // e computed ricalcola l'elenco da solo quando cambia un filtro o la lista
  prodotti = computed(() => this.prodottiServices.catalogo().filter(prod =>
    prod.name.toLowerCase().includes(this.name().trim().toLowerCase()) &&
    (!this.categoryId() || prod.categoryId === this.categoryId()) &&
    (!this.brand() || prod.brand === this.brand())
  ));

  ngOnInit(): void {
    this.categorieServices.list();
    this.prodottiServices.listActive().subscribe({
      // senza messaggio, il catalogo vuoto sembrerebbe un negozio senza prodotti
      error: () => this.msg.set('Catalogo non disponibile: riprova più tardi')
    });
  }

  filtriAttivi(): boolean {
    return !!this.name() || !!this.categoryId() || !!this.brand();
  }

  azzeraFiltri() {
    this.name.set('');
    this.categoryId.set(null);
    this.brand.set(null);
  }
}