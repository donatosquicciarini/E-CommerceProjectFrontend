import { Routes } from '@angular/router';
import { adminGuard } from './auth/admin-guard';
import { autentificateGuard } from './auth/autentificate-guard';
import { Dashboard } from './componenti/dashboard/dashboard';
import { GestioneUtenti } from './componenti/gestione-utenti/gestione-utenti';
import { Home } from './componenti/home/home';

export const routes: Routes = [
  {
    // path vuoto: la dashboard fa da cornice, ma non compare nell'indirizzo
    path: '', component: Dashboard, children: [
      // qui vanno le pagine
      { path: '', component: Home, pathMatch: 'full' },
      { path: 'admin/utenti', component: GestioneUtenti, canActivate: [autentificateGuard, adminGuard] }
]
    
  },
   { path: '**', redirectTo: '' } 
]