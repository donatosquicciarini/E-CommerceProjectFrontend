import { Routes } from '@angular/router';
import { adminGuard } from './auth/admin-guard';
import { autentificateGuard } from './auth/autentificate-guard';
import { Dashboard } from './componenti/dashboard/dashboard';
import { GestioneUtenti } from './componenti/gestione-utenti/gestione-utenti';
import { Home } from './componenti/home/home';
import { GestioneCategorie } from './componenti/gestione-categorie/gestione-categorie';
import { GestioneProdotti } from './componenti/gestione-prodotti/gestione-prodotti';
import { Carrello } from './componenti/carrello/carrello';
import { GestioneVarianti } from './componenti/gestione-varianti/gestione-varianti';
import { ProdottoDettaglio } from './componenti/prodotto-dettaglio/prodotto-dettaglio';
import { Checkout } from './componenti/checkout/checkout';
import { MieiOrdini } from './componenti/miei-ordini/miei-ordini';
import { OrdineDettaglio } from './componenti/ordine-dettaglio/ordine-dettaglio';
import { GestioneOrdini } from './componenti/gestione-ordini/gestione-ordini';

export const routes: Routes = [
  {
    // path vuoto: la dashboard fa da cornice, ma non compare nell'indirizzo
    path: '', component: Dashboard, children: [
      // qui vanno le pagine
      { path: '', component: Home, pathMatch: 'full' },
      { path: 'admin/utenti', component: GestioneUtenti, canActivate: [autentificateGuard, adminGuard] },
      { path: 'admin/categorie', component: GestioneCategorie, canActivate: [autentificateGuard, adminGuard] },
      { path: 'admin/prodotti', component: GestioneProdotti, canActivate: [autentificateGuard, adminGuard] },
      { path: 'admin/varianti', component: GestioneVarianti, canActivate: [autentificateGuard, adminGuard] },
      { path: 'admin/ordini', component: GestioneOrdini, canActivate: [autentificateGuard, adminGuard] },
      { path: 'prodotto/:id', component: ProdottoDettaglio },
      { path: 'carrello', component: Carrello, canActivate: [autentificateGuard] },
      { path: 'checkout', component: Checkout, canActivate: [autentificateGuard] },
      { path: 'ordini', component: MieiOrdini, canActivate: [autentificateGuard] },
      { path: 'ordini/:id', component: OrdineDettaglio, canActivate: [autentificateGuard] }
]
    
  },
   { path: '**', redirectTo: '' } 
]