import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { CategoriaDetails } from '../../dialogs/categoria-details/categoria-details';
import { CategoriesDTO } from '../../models/dto';
import { CategorieServices } from '../../services/categorie-services';
import { UtilitiesServices } from '../../services/utilities-services';

@Component({
  selector: 'app-gestione-categorie',
  imports: [MatButtonModule, MatCardModule, MatIconModule],
  templateUrl: './gestione-categorie.html',
  styleUrl: './gestione-categorie.css',
})
export class GestioneCategorie implements OnInit {
  private readonly categorieServices = inject(CategorieServices);
  private readonly util = inject(UtilitiesServices);

  categorie = this.categorieServices.categorie;

  ngOnInit(): void {
    this.categorieServices.list();
  }

  create() {
    this.callDialog(null, 'C');
  }

  onSelectedCategoria(cat: CategoriesDTO) {
    this.callDialog(cat, 'U');
  }

  private callDialog(cat: CategoriesDTO | null, mode: 'C' | 'U') {
    this.util.openDialog(CategoriaDetails, { categoria: cat, mode: mode }, { width: '500px' });
  }
}